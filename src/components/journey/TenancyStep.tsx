'use client';

import { useLang } from '../../i18n';
import { OCCUPANCY } from '../../lib/leadSchema';
import { ChoiceButton, FieldError, RadioDot, StepHeading, TextField } from './fields';
import { twoFields, type StepProps } from './shared';
import { cx } from '../ui';

/** Step 2: occupancy, units, value and rent, with the indicative offer. */
export function TenancyStep({
  values,
  errors,
  register,
  setValue,
  headingRef,
  indicativeRange,
}: StepProps & { indicativeRange: string | null }) {
  const { t } = useLang();
  const j = t.journey;
  return (
    <>
      <StepHeading headingRef={headingRef}>{j.rentedQuestion}</StepHeading>
      <div className="grid gap-[10px]" role="radiogroup" aria-label={j.rentedQuestion}>
        {OCCUPANCY.map((occKey) => {
          const chosen = values.occupancy === occKey;
          return (
            <ChoiceButton
              key={occKey}
              chosen={chosen}
              onSelect={() => setValue('occupancy', occKey, { shouldValidate: true })}
              marker={<RadioDot chosen={chosen} />}
            >
              {t.occupancy[occKey]}
            </ChoiceButton>
          );
        })}
      </div>
      <FieldError name="occupancy" errors={errors} />

      {values.occupancy && (
        <p className="mt-[14px] mb-0 mx-0 py-3 px-[14px] bg-sand border-l-2 border-green text-[14px] text-ink leading-[1.5]">
          {values.occupancy === 'partial' ? j.partialHint : j.rentedHint}
        </p>
      )}

      <TextField
        name="units"
        label={j.units}
        register={register}
        errors={errors}
        className="mt-[25px] w-[min(190px,100%)]"
        type="number"
        min="1"
        max="999"
        inputMode="numeric"
      />

      <div className={cx(twoFields, 'mt-[10px]')}>
        <TextField
          name="estValue"
          label={j.estValue}
          register={register}
          errors={errors}
          optional
          inputMode="numeric"
          placeholder={j.estValuePh}
        />
        <TextField
          name="monthlyRent"
          label={j.monthlyRent}
          register={register}
          errors={errors}
          optional
          inputMode="numeric"
          placeholder={j.monthlyRentPh}
        />
      </div>

      {indicativeRange && (
        <div className="mt-3 py-[18px] px-5 bg-mist border border-green/25 flex flex-col gap-1" role="status">
          <span className="text-[12px] uppercase tracking-[0.08em] font-semibold text-green">{j.indicativeTitle}</span>
          <strong className="font-serif text-[28px] font-normal text-forest">{indicativeRange}</strong>
          <small className="text-[13px] text-muted">{j.indicativeNote}</small>
        </div>
      )}
    </>
  );
}
