'use client';

import { useLang } from '../../i18n';
import { TIMELINES } from '../../lib/leadSchema';
import { cx, fieldLabel, journeyInput, optionalHint } from '../ui';
import { ChoiceButton, FieldError, RadioDot, StepHeading } from './fields';
import type { StepProps } from './shared';

/** Step 3: selling timeline and an optional message. */
export function TimelineStep({ values, errors, register, setValue, headingRef }: StepProps) {
  const { t } = useLang();
  const j = t.journey;
  return (
    <>
      <StepHeading headingRef={headingRef}>{j.timelineQuestion}</StepHeading>
      <div className="grid gap-[10px]" role="radiogroup" aria-label={j.timelineQuestion}>
        {TIMELINES.map((tlKey) => {
          const chosen = values.timeline === tlKey;
          return (
            <ChoiceButton
              key={tlKey}
              chosen={chosen}
              onSelect={() => setValue('timeline', tlKey, { shouldValidate: true })}
              marker={<RadioDot chosen={chosen} />}
            >
              {t.timeline[tlKey]}
            </ChoiceButton>
          );
        })}
      </div>
      <FieldError name="timeline" errors={errors} />

      <label className={cx(fieldLabel, 'mt-7')} htmlFor="j-message">
        <span>
          {j.message} <span className={optionalHint}>({j.optional})</span>
        </span>
        <textarea
          id="j-message"
          placeholder={j.messagePh}
          maxLength={1000}
          className={cx(journeyInput(), 'resize-y min-h-[68px]')}
          {...register('message')}
        />
        <FieldError name="message" errors={errors} />
      </label>
    </>
  );
}
