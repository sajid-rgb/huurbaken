'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLang } from '../i18n';
import { pathFor } from '../lib/routes';
import { clearDraft, loadDraft, readUtm, saveDraft } from '../lib/draft';
import { formSchema, houseUnitsError, type LeadFormInput } from '../lib/leadSchema';
import { computeIndicativeOffer } from '../lib/offer';
import { Arrow } from './Art';
import { backAction, cx, primaryAction } from './ui';
import { ContactStep } from './journey/ContactStep';
import { KEEP_DRAFT_PARAM } from './journey/JourneyLangSwitch';
import { JourneySidebar } from './journey/JourneySidebar';
import { JourneySuccess } from './journey/JourneySuccess';
import { PropertyStep } from './journey/PropertyStep';
import { SummaryStep } from './journey/SummaryStep';
import { TenancyStep } from './journey/TenancyStep';
import { TimelineStep } from './journey/TimelineStep';
import {
  DEFAULT_FORM_VALUES,
  LAST_STEP,
  PROGRESS_WIDTH,
  STEP_FIELDS,
  parseStepParam,
  type StepProps,
  type SubmitStatus,
} from './journey/shared';

export function JourneyModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang, t } = useLang();
  const router = useRouter();
  const searchParams = useSearchParams();
  const j = t.journey;

  const [step, setStep] = useState(() => parseStepParam(searchParams.get('step')) ?? 0);
  const [submitted, setSubmitted] = useState(false);
  const [leadRef, setLeadRef] = useState<string | null>(null);
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstOpen = useRef(true);
  const wasOpenRef = useRef(false);
  const draftRestoredRef = useRef(false);

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    trigger,
    watch,
    getFieldState,
    reset,
    formState: { errors },
  } = useForm<LeadFormInput>({
    resolver: zodResolver(formSchema),
    defaultValues: DEFAULT_FORM_VALUES,
    mode: 'onSubmit',
  });

  const values = watch();

  const indicativeRange = useMemo(
    () => computeIndicativeOffer(values.occupancy, values.estValue, values.monthlyRent, lang),
    [values.occupancy, values.estValue, values.monthlyRent, lang],
  );

  // Lock page scroll and close on Escape while open.
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const rawStepParam = searchParams.get('step');
  const keepDraft = searchParams.get(KEEP_DRAFT_PARAM) === '1';

  // On open: start fresh at step 1, or restore the saved draft when deep-linked to a later step
  // or arriving from the journey's language switch (`?keep=1`).
  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      return;
    }

    const justOpened = !wasOpenRef.current;
    wasOpenRef.current = true;
    const urlStep = parseStepParam(rawStepParam) ?? 0;

    if (justOpened) {
      if (urlStep === 0 && !keepDraft) {
        clearDraft();
        setSubmitted(false);
        setLeadRef(null);
        setStatus('idle');
        reset(DEFAULT_FORM_VALUES);
      } else {
        const draft = loadDraft();
        if (Object.keys(draft).length > 0) {
          reset({ ...DEFAULT_FORM_VALUES, ...draft });
        }
      }
      draftRestoredRef.current = true;
    }

    // The keep flag has done its job; drop it so a reload of this URL behaves normally.
    if (keepDraft) {
      router.replace(`${pathFor(lang, 'sell')}?step=${urlStep + 1}`, { scroll: false });
    }
  }, [open, rawStepParam, keepDraft, reset, router, lang]);

  // Persist the draft and re-validate fields that are currently invalid.
  useEffect(() => {
    const sub = watch((v, { name }) => {
      if (draftRestoredRef.current) {
        saveDraft(v as Partial<LeadFormInput>);
      }
      if (name && getFieldState(name).invalid) void trigger(name);
    });
    return () => sub.unsubscribe();
  }, [watch, trigger, getFieldState]);

  // Keep the step in sync with `?step=` (browser back/forward), normalising invalid values.
  useEffect(() => {
    if (!open || submitted) return;
    if (rawStepParam === null) {
      setStep(0);
      router.replace(`${pathFor(lang, 'sell')}?step=1`, { scroll: false });
      return;
    }
    const parsed = Number.parseInt(rawStepParam, 10);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 5) {
      const target = parsed - 1;
      setStep((prev) => (prev === target ? prev : target));
    } else {
      const clamped = Math.min(5, Math.max(1, Number.isFinite(parsed) ? parsed : 1));
      setStep(clamped - 1);
      router.replace(`${pathFor(lang, 'sell')}?step=${clamped}`, { scroll: false });
    }
  }, [open, submitted, rawStepParam, lang, router]);

  // Move focus to the new step's heading (not on first open).
  useEffect(() => {
    if (!open) return;
    if (firstOpen.current) {
      firstOpen.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, open]);

  if (!open) return null;

  function goToStep(nextStep: number, replace = false) {
    const clamped = Math.min(LAST_STEP, Math.max(0, nextStep));
    setStep(clamped);
    const url = `${pathFor(lang, 'sell')}?step=${clamped + 1}`;
    if (replace) {
      router.replace(url, { scroll: false });
    } else {
      router.push(url, { scroll: false });
    }
  }

  async function handleNext() {
    const fields = STEP_FIELDS[step];
    const ok = await trigger(fields, { shouldFocus: true });
    if (!ok) return;
    // Cross-field rule the schema can only apply once the whole form is valid (see leadSchema).
    const unitsError = step === 1 ? houseUnitsError(values.propertyType, values.units) : null;
    if (unitsError) {
      setError('units', { type: 'manual', message: unitsError }, { shouldFocus: true });
      return;
    }
    goToStep(step + 1);
  }

  const onSubmit = handleSubmit(
    async (data) => {
      setStatus('sending');
      try {
        const res = await fetch('/api/lead', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ ...data, locale: lang, utm: readUtm() }),
        });
        if (res.status === 429) {
          setStatus('rate');
          return;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as { ok?: boolean; id?: string };
        clearDraft();
        setLeadRef(json.id ? `HB-${json.id.slice(0, 8).toUpperCase()}` : null);
        setStatus('idle');
        setSubmitted(true);
        router.replace(pathFor(lang, 'sell'), { scroll: false });
      } catch {
        setStatus('error');
      }
    },
    (errs) => {
      const bad = STEP_FIELDS.findIndex((fields) => fields.some((f) => f in errs));
      if (bad >= 0 && bad !== step) goToStep(bad, true);
    },
  );

  function resetJourney(syncUrl = true) {
    clearDraft();
    setSubmitted(false);
    setLeadRef(null);
    setStatus('idle');
    reset(DEFAULT_FORM_VALUES);
    if (syncUrl) {
      goToStep(0, true);
    } else {
      setStep(0);
    }
  }

  function handleCloseAfterSuccess() {
    resetJourney(false);
    onClose();
  }

  const stepProps: StepProps = { values, errors, register, setValue, headingRef };

  return (
    <div
      className="fixed inset-0 z-[100] bg-paper grid grid-cols-[35%_65%] tablet:grid-cols-[28%_72%] phone:block phone:overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={j.heading}
    >
      <button
        type="button"
        className="absolute right-[22px] top-[18px] z-[5] w-10 h-10 grid place-items-center border-0 bg-transparent font-serif text-[32px] font-light cursor-pointer text-ink phone:text-white"
        onClick={submitted ? handleCloseAfterSuccess : onClose}
        aria-label={t.nav.close}
      >
        ×
      </button>

      <JourneySidebar step={step} submitted={submitted} />

      <form
        onSubmit={step === LAST_STEP ? onSubmit : (e) => e.preventDefault()}
        noValidate
        className="flex flex-col min-w-0 overflow-y-auto phone:min-h-[calc(100vh-78px)] phone:overflow-y-visible"
      >
        {submitted ? (
          <JourneySuccess leadRef={leadRef} onDone={handleCloseAfterSuccess} onRestart={() => resetJourney()} />
        ) : (
          <>
            <div className="h-[3px] bg-[#e1e2dc] flex-none" aria-hidden="true">
              <span className={cx('h-full block bg-orange transition-[width] duration-300 ease-[ease]', PROGRESS_WIDTH[step])} />
            </div>

            <div className="w-[min(690px,82%)] m-auto pt-10 px-0 pb-[25px] phone:w-auto phone:m-0 phone:pt-[45px] phone:px-[22px] phone:pb-[30px]">
              <span className="text-orange text-[12px] tracking-[0.1em] font-semibold">0{step + 1} / 05</span>

              {step === 0 && <PropertyStep {...stepProps} />}
              {step === 1 && <TenancyStep {...stepProps} indicativeRange={indicativeRange} />}
              {step === 2 && <TimelineStep {...stepProps} />}
              {step === 3 && <ContactStep {...stepProps} />}
              {step === 4 && (
                <SummaryStep values={values} headingRef={headingRef} status={status} indicativeRange={indicativeRange} />
              )}
            </div>

            <div className="h-[90px] flex-none py-[18px] px-[11%] border-t border-[#d7dad7] flex justify-between items-center bg-paper phone:py-[15px] phone:px-[22px] phone:sticky phone:bottom-0">
              <button
                type="button"
                className={backAction()}
                onClick={() => (step === 0 ? onClose() : goToStep(step - 1))}
              >
                {j.edit}
              </button>

              {step < LAST_STEP ? (
                <button key="next-btn" type="button" className={primaryAction()} onClick={() => void handleNext()}>
                  {j.next}
                  <Arrow />
                </button>
              ) : (
                <button
                  key="submit-btn"
                  type="submit"
                  className={cx(primaryAction(), 'disabled:opacity-35 disabled:cursor-not-allowed')}
                  disabled={status === 'sending'}
                >
                  {status === 'sending' ? j.sending : j.submit}
                  <Arrow />
                </button>
              )}
            </div>
          </>
        )}
      </form>
    </div>
  );
}
