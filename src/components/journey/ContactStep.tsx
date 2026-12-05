'use client';

import Link from 'next/link';
import { useLang } from '../../i18n';
import { CONTACT_TIMES } from '../../lib/leadSchema';
import { pathFor } from '../../lib/routes';
import { CustomSelect } from '../CustomSelect';
import { fieldLabel } from '../ui';
import { FieldError, StepHeading, TextField } from './fields';
import { twoFields, type StepProps } from './shared';

/** Step 4: contact details, preferred call time and consent. */
export function ContactStep({ values, errors, register, setValue, headingRef }: StepProps) {
  const { lang, t } = useLang();
  const j = t.journey;
  return (
    <>
      <StepHeading headingRef={headingRef}>{j.contactQuestion}</StepHeading>
      <div className={twoFields}>
        <TextField
          name="firstName"
          label={j.firstName}
          register={register}
          errors={errors}
          autoComplete="given-name"
          placeholder="Marianne"
        />
        <TextField
          name="lastName"
          label={j.lastName}
          register={register}
          errors={errors}
          autoComplete="family-name"
          placeholder="de Vries"
        />
      </div>

      <div className={twoFields}>
        <TextField
          name="email"
          label={j.email}
          register={register}
          errors={errors}
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="naam@email.nl"
        />
        <TextField
          name="phone"
          label={j.phone}
          register={register}
          errors={errors}
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          placeholder="+31 6 12345678"
        />
      </div>

      <div className={fieldLabel}>
        <span id="j-contactTime-label">{j.contactTimeLabel}</span>
        <CustomSelect
          id="j-contactTime"
          labelledBy="j-contactTime-label"
          value={(values.contactTime as (typeof CONTACT_TIMES)[number]) || 'any'}
          options={CONTACT_TIMES.map((k) => ({ value: k, label: t.contactTime[k] }))}
          onChange={(next) => setValue('contactTime', next, { shouldDirty: true, shouldValidate: true })}
        />
      </div>

      {/* Honeypot: hidden from people, filled in by bots. */}
      <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
        <label htmlFor="j-website">Website</label>
        <input id="j-website" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>

      <label className="flex items-start gap-3 mt-2 text-[13.5px] leading-[1.55] text-[#50635d] cursor-pointer">
        <input
          type="checkbox"
          className="w-[17px] h-[17px] mt-[2px] accent-forest flex-none"
          aria-invalid={!!errors.consent}
          aria-describedby={errors.consent ? 'j-consent-err' : undefined}
          {...register('consent')}
        />
        <span>
          {j.consentPrefix}
          <Link
            href={pathFor(lang, 'privacy')}
            target="_blank"
            rel="noopener"
            className="text-ink underline underline-offset-[3px]"
          >
            {j.consentLink}
          </Link>
          {j.consentSuffix}
        </span>
      </label>
      <FieldError name="consent" errors={errors} />

      <p className="text-[#5c6d67] text-[12.5px] leading-[1.6] mt-[14px]">{j.privacy}</p>
    </>
  );
}
