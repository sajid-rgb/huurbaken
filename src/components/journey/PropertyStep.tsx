'use client';

import { useLang } from '../../i18n';
import { PROPERTY_TYPES } from '../../lib/leadSchema';
import { ChoiceButton, FieldError, StepHeading, TextField } from './fields';
import type { StepProps } from './shared';

/** Step 1: address and property type. */
export function PropertyStep({ values, errors, register, setValue, headingRef }: StepProps) {
  const { t } = useLang();
  const j = t.journey;
  return (
    <>
      <StepHeading headingRef={headingRef}>{j.propertyQuestion}</StepHeading>
      <div className="grid grid-cols-[1fr_0.7fr_1.1fr] gap-6 narrow:grid-cols-[1fr] narrow:gap-[10px]">
        <TextField
          name="postcode"
          label={j.postcode}
          register={register}
          errors={errors}
          autoComplete="postal-code"
          placeholder="40212 / 3581 KR"
        />
        <TextField
          name="houseNumber"
          label={j.houseNumber}
          register={register}
          errors={errors}
          placeholder={j.houseNumberPh}
        />
        <TextField
          name="city"
          label={j.city}
          register={register}
          errors={errors}
          autoComplete="address-level2"
          placeholder="Düsseldorf / Utrecht"
        />
      </div>

      <p className="mt-[10px] mx-0 mb-[13px] uppercase tracking-[0.08em] text-[12px] font-semibold">{j.typeQuestion}</p>
      <div
        className="grid grid-cols-[1fr_1fr] gap-[9px] phone:grid-cols-[1fr] phone:gap-[10px]"
        role="radiogroup"
        aria-label={j.typeQuestion}
      >
        {PROPERTY_TYPES.map((typeKey) => {
          const label = t.propertyTypes[typeKey];
          return (
            <ChoiceButton
              key={typeKey}
              chosen={values.propertyType === typeKey}
              onSelect={() => setValue('propertyType', typeKey, { shouldValidate: true })}
              marker={
                <i
                  aria-hidden="true"
                  className="w-[29px] h-[29px] grid place-items-center bg-sand rounded-full font-serif not-italic text-[14px]"
                >
                  {label.charAt(0)}
                </i>
              }
            >
              {label}
            </ChoiceButton>
          );
        })}
      </div>
      <FieldError name="propertyType" errors={errors} />
    </>
  );
}
