'use client';

import type { ReactNode, RefObject } from 'react';
import { useLang } from '../../i18n';
import type { LeadFormInput } from '../../lib/leadSchema';
import { alertBox } from '../ui';
import { StepHeading } from './fields';
import { summaryRow, type SubmitStatus } from './shared';

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={summaryRow}>
      <span className="text-[#718079]">{label}</span>
      <strong className="font-medium">{children}</strong>
    </div>
  );
}

/** Step 5: review everything before submitting. */
export function SummaryStep({
  values,
  headingRef,
  status,
  indicativeRange,
}: {
  values: LeadFormInput;
  headingRef: RefObject<HTMLHeadingElement | null>;
  status: SubmitStatus;
  indicativeRange: string | null;
}) {
  const { t } = useLang();
  const j = t.journey;
  const unitSuffix = Number(values.units || '1') === 1 ? j.summaryUnitSingle : j.summaryUnitsSuffix;

  return (
    <>
      <StepHeading headingRef={headingRef}>{j.summary}</StepHeading>
      {status === 'error' && (
        <div className={alertBox} role="alert">
          {j.errors.server}
        </div>
      )}
      {status === 'rate' && (
        <div className={alertBox} role="alert">
          {j.errors.rate}
        </div>
      )}
      <div className="border-t border-[#aeb8b3]">
        <SummaryRow label={j.summaryProperty}>
          {values.postcode} {values.houseNumber}
          {values.city ? `, ${values.city}` : ''}
        </SummaryRow>
        <SummaryRow label={j.summaryType}>
          {values.propertyType ? t.propertyTypes[values.propertyType] : '—'} · {values.units || '1'} {unitSuffix}
        </SummaryRow>
        <SummaryRow label={j.summaryRented}>
          {values.occupancy ? t.occupancy[values.occupancy] : '—'}
          {values.monthlyRent ? ` · € ${values.monthlyRent} / mnd` : ''}
        </SummaryRow>
        {indicativeRange && <SummaryRow label={j.summaryEstimate}>{indicativeRange}</SummaryRow>}
        <SummaryRow label={j.summaryTimeline}>
          {values.timeline ? t.timeline[values.timeline as keyof typeof t.timeline] : t.timeline.explore}
        </SummaryRow>
        <SummaryRow label={j.summaryContact}>
          {values.firstName} {values.lastName}
          <br />
          {values.email} · {values.phone} ({t.contactTime[values.contactTime ?? 'any']})
        </SummaryRow>
      </div>
    </>
  );
}
