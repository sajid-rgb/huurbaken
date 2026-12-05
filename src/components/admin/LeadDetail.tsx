'use client';

import type { ReactNode } from 'react';
import { LEAD_STATUSES, type LeadRecord, type LeadStatus } from '@/lib/leadsData';
import { SectionLoader } from '@/components/Art';
import { cx } from '@/components/ui';
import {
  CONTACT_TIME_LABELS,
  OCCUPANCY_LABELS,
  STATUS_LABELS,
  TIMELINE_LABELS,
  TYPE_LABELS,
  fmtDate,
  fmtEuro,
  isPriority,
  unitWord,
} from './format';
import { STATUS_BADGE, detailLabel, emptyState, leadRefCls, prioTag, statusBadge, toggleButton } from './styles';

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-[3px]">
      <span className={detailLabel}>{label}</span>
      <strong className="text-[15px] font-medium">{children}</strong>
    </div>
  );
}

const contactLink = 'underline underline-offset-[3px]';

/** Side panel with the selected lead's full details and pipeline-stage buttons. */
export function LeadDetail({
  lead,
  saving,
  onStatusChange,
}: {
  lead: LeadRecord | null;
  saving: boolean;
  onStatusChange: (status: LeadStatus) => void;
}) {
  return (
    <aside className="bg-sand border border-ink/16 p-7 sticky top-5 tablet:static" aria-label="Lead details">
      {lead ? (
        <>
          <div className="flex justify-between items-start gap-3 pb-5 border-b border-ink/16">
            <div>
              <span className={leadRefCls}>
                HB-{lead.id.slice(0, 8).toUpperCase()}
                {isPriority(lead) && <em className={prioTag}>PRIO</em>}
              </span>
              <h2 className="mt-[6px] mx-0 mb-1 font-serif text-[32px] font-normal leading-[1.05]">
                {lead.first_name} {lead.last_name}
              </h2>
              <small className="text-[13px] text-muted">Submitted {fmtDate(lead.created_at)}</small>
            </div>
            <span className={cx(statusBadge, STATUS_BADGE[lead.status])}>{STATUS_LABELS[lead.status]}</span>
          </div>

          <div className="py-[18px] px-0 border-b border-ink/16">
            <div className="flex items-center justify-between gap-3 mb-[10px]">
              <span className={cx('block font-semibold', detailLabel)}>Pipeline stage</span>
              {saving && <SectionLoader label="Saving…" />}
            </div>
            <div className="flex gap-[6px] flex-wrap">
              {LEAD_STATUSES.map((st) => (
                <button
                  type="button"
                  key={st}
                  disabled={saving}
                  className={cx(
                    'border py-[7px] px-[11px] text-[12.5px] font-medium cursor-pointer',
                    toggleButton(lead.status === st, 'border-ink/24 bg-paper text-ink'),
                  )}
                  onClick={() => onStatusChange(st)}
                >
                  {STATUS_LABELS[st]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-[1fr_1fr] gap-y-4 gap-x-5 py-5 px-0 phone:grid-cols-[1fr]">
            <Detail label="Address">
              {lead.postcode} {lead.house_number}
              {lead.city ? `, ${lead.city}` : ''}
            </Detail>
            <Detail label="Property & units">
              {TYPE_LABELS[lead.property_type]} · {lead.units} {unitWord(lead.units)}
            </Detail>
            <Detail label="Occupancy">{OCCUPANCY_LABELS[lead.occupancy] ?? lead.occupancy}</Detail>
            <Detail label="Monthly rent">{lead.monthly_rent ? `${fmtEuro(lead.monthly_rent)} / mo` : '—'}</Detail>
            <Detail label="Owner est. value">{fmtEuro(lead.est_value)}</Detail>
            <Detail label="Selling timeline">{TIMELINE_LABELS[lead.timeline ?? ''] ?? 'Not specified'}</Detail>
            <Detail label="Phone">
              <a className={contactLink} href={`tel:${lead.phone}`}>
                {lead.phone}
              </a>
            </Detail>
            <Detail label="Email">
              <a className={contactLink} href={`mailto:${lead.email}`}>
                {lead.email}
              </a>
            </Detail>
            <Detail label="Best time to call">{CONTACT_TIME_LABELS[lead.contact_time] ?? lead.contact_time}</Detail>
            <Detail label="Language">{lead.locale.toUpperCase()}</Detail>
          </div>

          {lead.message && (
            <div className="p-4 bg-paper border-l-2 border-orange">
              <span className={cx('block mb-[6px]', detailLabel)}>Owner notes</span>
              <p className="m-0 text-[14.5px] leading-[1.6]">{lead.message}</p>
            </div>
          )}
        </>
      ) : (
        <div className={emptyState}>Select a lead from the list to inspect full property and contact details.</div>
      )}
    </aside>
  );
}
