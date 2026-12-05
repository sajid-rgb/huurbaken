'use client';

import { useEffect, useRef, type ReactNode } from 'react';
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

/** Matches the `tablet` breakpoint in globals.css: below it the panel becomes a slide-over sheet. */
const SHEET_QUERY = '(max-width: 900px)';

/**
 * Selected lead's full details and pipeline-stage buttons.
 * Desktop: sticky side panel next to the list. Tablet and phone: a sheet that slides in from the
 * right when a lead is tapped (`sheetOpen`), full screen on phones, so details never end up below the list.
 */
export function LeadDetail({
  lead,
  saving,
  onStatusChange,
  sheetOpen,
  onCloseSheet,
}: {
  lead: LeadRecord | null;
  saving: boolean;
  onStatusChange: (status: LeadStatus) => void;
  sheetOpen: boolean;
  onCloseSheet: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  // While the sheet is open on a small screen: lock page scroll, close on Escape, and move focus
  // into the sheet; give focus back to the tapped row when it closes.
  useEffect(() => {
    if (!sheetOpen || !window.matchMedia(SHEET_QUERY).matches) return;
    const returnFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Focus after the open classes are applied (the sheet must be visible to take focus).
    const frame = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseSheet();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      returnFocus?.focus({ preventScroll: true });
    };
  }, [sheetOpen, onCloseSheet]);

  return (
    <>
      {sheetOpen && (
        <div
          className="hidden tablet:block fixed inset-0 z-[150] bg-ink/45"
          aria-hidden="true"
          onClick={onCloseSheet}
        />
      )}
      <aside
        className={cx(
          'bg-sand border border-ink/16 p-7 sticky top-5',
          'tablet:fixed tablet:top-0 tablet:bottom-0 tablet:right-0 tablet:z-[160] tablet:w-[min(560px,100%)] tablet:p-0',
          'tablet:border-0 tablet:border-l tablet:overflow-y-auto tablet:overscroll-contain tablet:shadow-[-12px_0_40px_rgba(20,43,37,0.18)]',
          'tablet:duration-300 tablet:ease-[cubic-bezier(0.2,0.8,0.2,1)]',
          // Visibility only transitions on close (hide after sliding out). On open it switches at once,
          // so the sheet can take focus straight away.
          sheetOpen
            ? 'tablet:translate-x-0 tablet:visible tablet:transition-transform'
            : 'tablet:translate-x-full tablet:invisible tablet:transition-[transform,visibility]',
        )}
        aria-label="Lead details"
      >
        <div className="hidden tablet:flex sticky top-0 z-[1] items-center gap-3 py-3 px-6 bg-sand border-b border-ink/16 phone:px-5">
          <button
            ref={closeRef}
            type="button"
            className="inline-flex items-center gap-2 min-h-11 border-0 bg-transparent p-0 text-[14px] font-medium text-ink cursor-pointer"
            onClick={onCloseSheet}
          >
            <span aria-hidden="true" className="text-[18px] leading-none">←</span>
            All leads
          </button>
        </div>
        <div className="tablet:p-6 phone:p-5">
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
        </div>
      </aside>
    </>
  );
}
