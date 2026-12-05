'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { fmt, useLang } from '../i18n';
import { pathFor } from '../lib/routes';
import { clearDraft, loadDraft, readUtm, saveDraft, saveStep } from '../lib/draft';
import {
  CONTACT_TIMES,
  OCCUPANCY,
  PROPERTY_TYPES,
  formSchema,
  type LeadFormInput,
} from '../lib/leadSchema';
import { Arrow, Check, Logo } from './Art';
import { CustomSelect } from './CustomSelect';

type FieldName = FieldPath<LeadFormInput>;

const STEP_FIELDS: FieldName[][] = [
  ['postcode', 'houseNumber', 'city', 'propertyType'],
  ['occupancy', 'units', 'estValue', 'monthlyRent'],
  ['timeline', 'message'],
  ['firstName', 'lastName', 'email', 'phone', 'contactTime', 'consent'],
  [],
];

type SubmitStatus = 'idle' | 'sending' | 'error' | 'rate';

function parseEuro(raw?: string): number {
  if (!raw) return 0;
  const digits = raw.replace(/[^\d]/g, '');
  return digits ? Number(digits) : 0;
}

function formatEuro(amount: number, lang: 'nl' | 'en'): string {
  const rounded = Math.round(amount / 1000) * 1000;
  return new Intl.NumberFormat(lang === 'nl' ? 'nl-NL' : 'en-GB', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(rounded);
}

function computeIndicativeOffer(
  occupancy: LeadFormInput['occupancy'] | undefined,
  estValueRaw: string | undefined,
  monthlyRentRaw: string | undefined,
  lang: 'nl' | 'en',
): string | null {
  const est = parseEuro(estValueRaw);
  const rent = occupancy === 'vacant' ? 0 : parseEuro(monthlyRentRaw);

  if (est <= 0 && rent <= 0) return null;

  let low = 0;
  let high = 0;

  if (rent > 0 && est > 0) {
    const rentLow = rent * 12 * 14.5;
    const rentHigh = rent * 12 * 17.5;
    const factorLow = occupancy === 'partial' ? 0.84 : 0.78;
    const factorHigh = occupancy === 'partial' ? 0.91 : 0.86;
    low = Math.round((rentLow + est * factorLow) / 2);
    high = Math.round((rentHigh + est * factorHigh) / 2);
  } else if (rent > 0) {
    low = rent * 12 * 14.5;
    high = rent * 12 * 17.5;
  } else {
    if (occupancy === 'vacant') {
      low = est * 0.9;
      high = est * 0.96;
    } else if (occupancy === 'partial') {
      low = est * 0.84;
      high = est * 0.91;
    } else {
      low = est * 0.78;
      high = est * 0.86;
    }
  }

  if (low < 25000 || high < low) return null;
  return `${formatEuro(low, lang)} – ${formatEuro(high, lang)}`;
}

const DEFAULT_FORM_VALUES: LeadFormInput = {
  postcode: '',
  houseNumber: '',
  city: '',
  propertyType: undefined as unknown as LeadFormInput['propertyType'],
  occupancy: undefined as unknown as LeadFormInput['occupancy'],
  units: '1',
  estValue: '',
  monthlyRent: '',
  timeline: '',
  message: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  contactTime: 'any',
  consent: false,
  website: '',
};

function parseStepParam(raw: string | null): number | null {
  if (raw === null) return null;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return null;
  return Math.min(4, Math.max(0, parsed - 1));
}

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

  useEffect(() => {
    if (!open) {
      wasOpenRef.current = false;
      return;
    }

    const justOpened = !wasOpenRef.current;
    wasOpenRef.current = true;
    const urlStep = parseStepParam(rawStepParam) ?? 0;

    if (justOpened) {
      if (urlStep === 0) {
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
  }, [open, rawStepParam, reset]);

  useEffect(() => {
    const sub = watch((v, { name }) => {
      if (draftRestoredRef.current) {
        saveDraft(v as Partial<LeadFormInput>);
      }
      if (name && getFieldState(name).invalid) void trigger(name);
    });
    return () => sub.unsubscribe();
  }, [watch, trigger, getFieldState]);

  useEffect(() => {
    if (!open || submitted) return;
    if (rawStepParam === null) {
      setStep(0);
      saveStep(0);
      router.replace(`${pathFor(lang, 'sell')}?step=1`, { scroll: false });
      return;
    }
    const parsed = Number.parseInt(rawStepParam, 10);
    if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 5) {
      const target = parsed - 1;
      setStep((prev) => (prev === target ? prev : target));
      saveStep(target);
    } else {
      const clamped = Math.min(5, Math.max(1, Number.isFinite(parsed) ? parsed : 1));
      setStep(clamped - 1);
      saveStep(clamped - 1);
      router.replace(`${pathFor(lang, 'sell')}?step=${clamped}`, { scroll: false });
    }
  }, [open, submitted, rawStepParam, lang, router]);

  useEffect(() => {
    if (!open) return;
    saveStep(step);
    if (firstOpen.current) {
      firstOpen.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, open]);

  if (!open) return null;

  function goToStep(nextStep: number, replace = false) {
    const clamped = Math.min(4, Math.max(0, nextStep));
    setStep(clamped);
    saveStep(clamped);
    const url = `${pathFor(lang, 'sell')}?step=${clamped + 1}`;
    if (replace) {
      router.replace(url, { scroll: false });
    } else {
      router.push(url, { scroll: false });
    }
  }

  const errorText = (name: FieldName): string | undefined => {
    const key = (errors as Record<string, { message?: string } | undefined>)[name]?.message;
    if (!key) return undefined;
    return (j.errors as Record<string, string>)[key] ?? j.errors.required;
  };

  const Err = ({ name }: { name: FieldName }) => {
    const msg = errorText(name);
    return msg ? (
      <p className="err" id={`j-${name}-err`} role="alert">
        {msg}
      </p>
    ) : null;
  };

  async function handleNext() {
    const fields = STEP_FIELDS[step];
    const ok = await trigger(fields, { shouldFocus: true });
    if (step === 0 && !values.city?.trim()) {
      setError('city', { type: 'manual', message: 'required' }, { shouldFocus: true });
      return;
    }
    if (step === 2 && !values.timeline) {
      setError('timeline', { type: 'manual', message: 'required' });
      return;
    }
    if (ok) goToStep(step + 1);
  }

  const onSubmit = handleSubmit(
    async (data) => {
      setStatus('sending');
      const payload = data.occupancy === 'vacant' ? { ...data, monthlyRent: '' } : data;
      try {
        const res = await fetch('/api/lead', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ ...payload, locale: lang, utm: readUtm() }),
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
      saveStep(0);
    }
  }

  function handleCloseAfterSuccess() {
    resetJourney(false);
    onClose();
  }

  const unitCount = Number(values.units || '1');
  const unitSuffix = unitCount === 1 ? j.summaryUnitSingle : j.summaryUnitsSuffix;

  return (
    <div className="journey" role="dialog" aria-modal="true" aria-label={j.heading}>
      <button
        type="button"
        className="journey-close"
        onClick={submitted ? handleCloseAfterSuccess : onClose}
        aria-label={t.nav.close}
      >
        ×
      </button>

      <aside>
        <Logo />
        <div>
          <p>{j.kicker}</p>
          <h2>{j.heading}</h2>
          <span>{j.time}</span>
        </div>
        <ol aria-label={fmt(j.stepOf, { n: step + 1 })}>
          {j.labels.map((label, index) => {
            const isCurrent = index === step && !submitted;
            const isDone = index < step || submitted;
            return (
              <li
                key={label}
                className={isCurrent ? 'current' : isDone ? 'done' : ''}
                aria-current={isCurrent ? 'step' : undefined}
              >
                <i>{isDone ? '✓' : index + 1}</i>
                {label}
              </li>
            );
          })}
        </ol>
        <small>
          {t.contact.email}
          <br />
          {t.contact.phone}
        </small>
      </aside>

      <form onSubmit={step === 4 ? onSubmit : (e) => e.preventDefault()} noValidate>
        {submitted ? (
          <div className="journey-success">
            <span>
              <Check />
            </span>
            <p>HUURBAKEN GMBH</p>
            <h2>{j.success}</h2>
            {leadRef && (
              <div className="ref-pill">
                <span>{j.successRef}:</span> <strong>{leadRef}</strong>
              </div>
            )}
            <p>{j.successText}</p>
            <div className="success-actions">
              <button type="button" className="primary-action" onClick={handleCloseAfterSuccess}>
                {j.backHome}
                <Arrow />
              </button>
              <button type="button" className="outline-action" onClick={() => window.print()}>
                {j.printSummary}
              </button>
              <button type="button" className="back-action" onClick={() => resetJourney()}>
                {j.newRequest}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="journey-progress" aria-hidden="true">
              <span style={{ width: `${(step + 1) * 20}%` }} />
            </div>

            <div className="journey-content">
              <span className="step-count">0{step + 1} / 05</span>

              {step === 0 && (
                <>
                  <h2 ref={headingRef} tabIndex={-1}>
                    {j.propertyQuestion}
                  </h2>
                  <div className="three-fields">
                    <label className="field-label" htmlFor="j-postcode">
                      {j.postcode}
                      <input
                        id="j-postcode"
                        autoComplete="postal-code"
                        placeholder="40212 / 3581 KR"
                        aria-invalid={!!errors.postcode}
                        aria-describedby={errors.postcode ? 'j-postcode-err' : undefined}
                        {...register('postcode')}
                      />
                      <Err name="postcode" />
                    </label>
                    <label className="field-label" htmlFor="j-houseNumber">
                      {j.houseNumber}
                      <input
                        id="j-houseNumber"
                        placeholder={j.houseNumberPh}
                        aria-invalid={!!errors.houseNumber}
                        aria-describedby={errors.houseNumber ? 'j-houseNumber-err' : undefined}
                        {...register('houseNumber')}
                      />
                      <Err name="houseNumber" />
                    </label>
                    <label className="field-label" htmlFor="j-city">
                      {j.city}
                      <input
                        id="j-city"
                        autoComplete="address-level2"
                        placeholder="Düsseldorf / Utrecht"
                        aria-invalid={!!errors.city}
                        aria-describedby={errors.city ? 'j-city-err' : undefined}
                        {...register('city')}
                      />
                      <Err name="city" />
                    </label>
                  </div>

                  <p className="question-label">{j.typeQuestion}</p>
                  <div className="choice-grid" role="radiogroup" aria-label={j.typeQuestion}>
                    {PROPERTY_TYPES.map((typeKey) => {
                      const label = t.propertyTypes[typeKey];
                      const chosen = values.propertyType === typeKey;
                      return (
                        <button
                          type="button"
                          key={typeKey}
                          role="radio"
                          aria-checked={chosen}
                          className={chosen ? 'chosen' : ''}
                          onClick={() => setValue('propertyType', typeKey, { shouldValidate: true })}
                        >
                          <i aria-hidden="true">{label.charAt(0)}</i>
                          {label}
                          <span aria-hidden="true">✓</span>
                        </button>
                      );
                    })}
                  </div>
                  <Err name="propertyType" />
                </>
              )}

              {step === 1 && (
                <>
                  <h2 ref={headingRef} tabIndex={-1}>
                    {j.rentedQuestion}
                  </h2>
                  <div className="stacked-choices" role="radiogroup" aria-label={j.rentedQuestion}>
                    {OCCUPANCY.map((occKey) => {
                      const label = t.occupancy[occKey];
                      const chosen = values.occupancy === occKey;
                      return (
                        <button
                          type="button"
                          key={occKey}
                          role="radio"
                          aria-checked={chosen}
                          className={chosen ? 'chosen' : ''}
                          onClick={() => setValue('occupancy', occKey, { shouldValidate: true })}
                        >
                          <i aria-hidden="true" />
                          {label}
                          <span aria-hidden="true">✓</span>
                        </button>
                      );
                    })}
                  </div>
                  <Err name="occupancy" />

                  {values.occupancy && (
                    <p className="occupancy-hint">
                      {values.occupancy === 'vacant' ? j.vacantHint : j.rentedHint}
                    </p>
                  )}

                  <label className="field-label unit-field" htmlFor="j-units">
                    {j.units}
                    <input
                      id="j-units"
                      type="number"
                      min="1"
                      max="999"
                      inputMode="numeric"
                      aria-invalid={!!errors.units}
                      aria-describedby={errors.units ? 'j-units-err' : undefined}
                      {...register('units')}
                    />
                    <Err name="units" />
                  </label>

                  <div className={values.occupancy === 'vacant' ? '' : 'two-fields'} style={{ marginTop: 10 }}>
                    <label className="field-label" htmlFor="j-estValue">
                      <span>
                        {j.estValue} <span className="opt">({j.optional})</span>
                      </span>
                      <input
                        id="j-estValue"
                        inputMode="numeric"
                        placeholder={j.estValuePh}
                        {...register('estValue')}
                      />
                    </label>
                    {values.occupancy !== 'vacant' && (
                      <label className="field-label" htmlFor="j-monthlyRent">
                        <span>
                          {j.monthlyRent} <span className="opt">({j.optional})</span>
                        </span>
                        <input
                          id="j-monthlyRent"
                          inputMode="numeric"
                          placeholder={j.monthlyRentPh}
                          {...register('monthlyRent')}
                        />
                      </label>
                    )}
                  </div>

                  {indicativeRange && (
                    <div className="estimate-box" role="status">
                      <span>{j.indicativeTitle}</span>
                      <strong>{indicativeRange}</strong>
                      <small>{j.indicativeNote}</small>
                    </div>
                  )}
                </>
              )}

              {step === 2 && (
                <>
                  <h2 ref={headingRef} tabIndex={-1}>
                    {j.timelineQuestion}
                  </h2>
                  <div className="stacked-choices" role="radiogroup" aria-label={j.timelineQuestion}>
                    {(['asap', 'm3', 'm6', 'explore'] as const).map((tlKey) => {
                      const label = t.timeline[tlKey];
                      const chosen = values.timeline === tlKey;
                      return (
                        <button
                          type="button"
                          key={tlKey}
                          role="radio"
                          aria-checked={chosen}
                          className={chosen ? 'chosen' : ''}
                          onClick={() => setValue('timeline', tlKey, { shouldValidate: true })}
                        >
                          <i aria-hidden="true" />
                          {label}
                          <span aria-hidden="true">✓</span>
                        </button>
                      );
                    })}
                  </div>
                  <Err name="timeline" />

                  <label className="field-label" htmlFor="j-message" style={{ marginTop: 28 }}>
                    <span>
                      {j.message} <span className="opt">({j.optional})</span>
                    </span>
                    <textarea
                      id="j-message"
                      placeholder={j.messagePh}
                      maxLength={1000}
                      {...register('message')}
                    />
                    <Err name="message" />
                  </label>
                </>
              )}

              {step === 3 && (
                <>
                  <h2 ref={headingRef} tabIndex={-1}>
                    {j.contactQuestion}
                  </h2>
                  <div className="two-fields">
                    <label className="field-label" htmlFor="j-firstName">
                      {j.firstName}
                      <input
                        id="j-firstName"
                        autoComplete="given-name"
                        placeholder="Marianne"
                        aria-invalid={!!errors.firstName}
                        aria-describedby={errors.firstName ? 'j-firstName-err' : undefined}
                        {...register('firstName')}
                      />
                      <Err name="firstName" />
                    </label>
                    <label className="field-label" htmlFor="j-lastName">
                      {j.lastName}
                      <input
                        id="j-lastName"
                        autoComplete="family-name"
                        placeholder="de Vries"
                        aria-invalid={!!errors.lastName}
                        aria-describedby={errors.lastName ? 'j-lastName-err' : undefined}
                        {...register('lastName')}
                      />
                      <Err name="lastName" />
                    </label>
                  </div>

                  <div className="two-fields">
                    <label className="field-label" htmlFor="j-email">
                      {j.email}
                      <input
                        id="j-email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        placeholder="naam@email.nl"
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? 'j-email-err' : undefined}
                        {...register('email')}
                      />
                      <Err name="email" />
                    </label>
                    <label className="field-label" htmlFor="j-phone">
                      {j.phone}
                      <input
                        id="j-phone"
                        type="tel"
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="+31 6 12345678"
                        aria-invalid={!!errors.phone}
                        aria-describedby={errors.phone ? 'j-phone-err' : undefined}
                        {...register('phone')}
                      />
                      <Err name="phone" />
                    </label>
                  </div>

                  <div className="field-group">
                    <span id="j-contactTime-label" className="field-label-text">
                      {j.contactTimeLabel}
                    </span>
                    <CustomSelect
                      id="j-contactTime"
                      labelledBy="j-contactTime-label"
                      value={(values.contactTime as (typeof CONTACT_TIMES)[number]) || 'any'}
                      options={CONTACT_TIMES.map((k) => ({ value: k, label: t.contactTime[k] }))}
                      onChange={(next) => setValue('contactTime', next, { shouldDirty: true, shouldValidate: true })}
                    />
                  </div>

                  <div className="hp" aria-hidden="true">
                    <label htmlFor="j-website">Website</label>
                    <input id="j-website" tabIndex={-1} autoComplete="off" {...register('website')} />
                  </div>

                  <label className="hb-consent">
                    <input
                      type="checkbox"
                      aria-invalid={!!errors.consent}
                      aria-describedby={errors.consent ? 'j-consent-err' : undefined}
                      {...register('consent')}
                    />
                    <span>
                      {j.consentPrefix}
                      <Link href={pathFor(lang, 'privacy')} target="_blank" rel="noopener">
                        {j.consentLink}
                      </Link>
                      {j.consentSuffix}
                    </span>
                  </label>
                  <Err name="consent" />

                  <p className="privacy-note">{j.privacy}</p>
                </>
              )}

              {step === 4 && (
                <>
                  <h2 ref={headingRef} tabIndex={-1}>
                    {j.summary}
                  </h2>
                  {status === 'error' && (
                    <div className="alert" role="alert">
                      {j.errors.server}
                    </div>
                  )}
                  {status === 'rate' && (
                    <div className="alert" role="alert">
                      {j.errors.rate}
                    </div>
                  )}
                  <div className="summary">
                    <div>
                      <span>{j.summaryProperty}</span>
                      <strong>
                        {values.postcode} {values.houseNumber}
                        {values.city ? `, ${values.city}` : ''}
                      </strong>
                    </div>
                    <div>
                      <span>{j.summaryType}</span>
                      <strong>
                        {values.propertyType ? t.propertyTypes[values.propertyType] : '—'} · {values.units || '1'} {unitSuffix}
                      </strong>
                    </div>
                    <div>
                      <span>{j.summaryRented}</span>
                      <strong>
                        {values.occupancy ? t.occupancy[values.occupancy] : '—'}
                        {values.occupancy !== 'vacant' && values.monthlyRent ? ` · € ${values.monthlyRent} / mnd` : ''}
                      </strong>
                    </div>
                    {indicativeRange && (
                      <div>
                        <span>{j.summaryEstimate}</span>
                        <strong>{indicativeRange}</strong>
                      </div>
                    )}
                    <div>
                      <span>{j.summaryTimeline}</span>
                      <strong>
                        {values.timeline ? t.timeline[values.timeline as keyof typeof t.timeline] : t.timeline.explore}
                      </strong>
                    </div>
                    <div>
                      <span>{j.summaryContact}</span>
                      <strong>
                        {values.firstName} {values.lastName}
                        <br />
                        {values.email} · {values.phone} ({t.contactTime[values.contactTime ?? 'any']})
                      </strong>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="journey-actions">
              <button
                type="button"
                className="back-action"
                onClick={() => (step === 0 ? onClose() : goToStep(step - 1))}
              >
                {j.edit}
              </button>

              {step < 4 ? (
                <button key="next-btn" type="button" className="primary-action" onClick={() => void handleNext()}>
                  {j.next}
                  <Arrow />
                </button>
              ) : (
                <button key="submit-btn" type="submit" className="primary-action" disabled={status === 'sending'}>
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
