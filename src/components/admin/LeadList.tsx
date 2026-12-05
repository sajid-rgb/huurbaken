'use client';

import { useState } from 'react';
import type { LeadRecord } from '@/lib/leadsData';
import { SectionLoader } from '@/components/Art';
import { cx, sectionBar } from '@/components/ui';
import { OCCUPANCY_LABELS, STATUS_LABELS, TYPE_LABELS, fmtEuro, isPriority, leadRefOf, unitWord } from './format';
import { STATUS_BADGE, dimWhileLoading, emptyState, leadRefCls, prioTag, rowLine, statusBadge } from './styles';

function TrashIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LeadRow({
  lead,
  active,
  confirming,
  deleting,
  deleteDisabled,
  deleteError,
  onSelect,
  onAskDelete,
  onCancelDelete,
  onConfirmDelete,
}: {
  lead: LeadRecord;
  active: boolean;
  confirming: boolean;
  deleting: boolean;
  deleteDisabled: boolean;
  deleteError: string;
  onSelect: () => void;
  onAskDelete: () => void;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
}) {
  const ref = leadRefOf(lead.id);
  return (
    <div
      className={cx(
        'flex flex-col border-b border-ink/16 transition-[background] duration-[120ms]',
        active ? 'bg-mist shadow-[inset_3px_0_0_var(--color-forest)]' : 'bg-white hover:bg-sand',
      )}
    >
      <div className="flex items-stretch">
        <button
          type="button"
          className="flex-1 min-w-0 text-left border-0 bg-transparent py-[18px] pl-5 pr-2 cursor-pointer flex flex-col gap-2"
          onClick={onSelect}
        >
          <div className={rowLine}>
            <span className={leadRefCls}>
              {ref}
              {isPriority(lead) && <em className={prioTag}>PRIO</em>}
            </span>
            <span className={cx(statusBadge, STATUS_BADGE[lead.status])}>{STATUS_LABELS[lead.status]}</span>
          </div>
          <div className={rowLine}>
            <strong className="font-serif text-[21px] font-normal">
              {lead.first_name} {lead.last_name}
            </strong>
            <span className="text-[14px] text-muted">
              {lead.postcode} {lead.house_number}
              {lead.city ? `, ${lead.city}` : ''}
            </span>
          </div>
          <div className={cx(rowLine, 'text-[13px] text-muted')}>
            <span>
              {TYPE_LABELS[lead.property_type]} · {lead.units} {unitWord(lead.units)}
            </span>
            <span>{OCCUPANCY_LABELS[lead.occupancy] ?? lead.occupancy}</span>
            <span>{lead.monthly_rent ? `${fmtEuro(lead.monthly_rent)}/mo` : fmtEuro(lead.est_value)}</span>
          </div>
        </button>
        <button
          type="button"
          aria-label={`Delete lead ${ref}`}
          title="Delete lead"
          aria-expanded={confirming}
          disabled={deleteDisabled}
          className={cx(
            'shrink-0 w-12 border-0 bg-transparent flex items-start justify-center pt-[18px] cursor-pointer transition-colors duration-[120ms]',
            'disabled:cursor-not-allowed disabled:opacity-40',
            confirming ? 'text-error' : 'text-muted hover:text-error',
          )}
          onClick={confirming ? onCancelDelete : onAskDelete}
        >
          <TrashIcon />
        </button>
      </div>

      {confirming && (
        <div
          role="alertdialog"
          aria-label={`Confirm deleting lead ${ref}`}
          className="flex items-center justify-between gap-3 flex-wrap py-3 px-5 bg-[#fdf3f2] border-t border-error/30 text-[13.5px] text-[#7a1a14]"
          onKeyDown={(e) => {
            if (e.key === 'Escape' && !deleting) onCancelDelete();
          }}
        >
          <div className="flex flex-col gap-1">
            <span>
              Delete <strong>{ref}</strong> ({lead.first_name} {lead.last_name}) permanently? This cannot be undone.
            </span>
            {deleteError && <span className="font-medium text-error">{deleteError}</span>}
          </div>
          <div className="flex items-center gap-2">
            {deleting && <SectionLoader label="Deleting…" />}
            <button
              type="button"
              autoFocus
              disabled={deleting}
              className="border border-ink/24 bg-white text-ink py-[7px] px-[13px] text-[12.5px] font-medium cursor-pointer disabled:opacity-50"
              onClick={onCancelDelete}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              className="border border-error bg-error text-white py-[7px] px-[13px] text-[12.5px] font-medium cursor-pointer disabled:opacity-50"
              onClick={onConfirmDelete}
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Lead rows with the reload indicator. Pagination is rendered by the caller below it. */
export function LeadList({
  leads,
  selectedId,
  loading,
  onSelect,
  deletingId,
  deleteError,
  onDelete,
  onClearDeleteError,
}: {
  leads: LeadRecord[];
  selectedId: string | null;
  loading: boolean;
  onSelect: (id: string) => void;
  deletingId: string | null;
  deleteError: string;
  onDelete: (id: string) => Promise<boolean>;
  onClearDeleteError: () => void;
}) {
  const [confirmingId, setConfirmingId] = useState<string | null>(null);

  function askDelete(id: string) {
    onClearDeleteError();
    setConfirmingId(id);
  }
  function cancelDelete() {
    onClearDeleteError();
    setConfirmingId(null);
  }
  async function confirmDelete(id: string) {
    if (await onDelete(id)) setConfirmingId(null);
  }

  return (
    <>
      {loading && (
        <>
          <div className={sectionBar} aria-hidden="true" />
          <div className="flex items-center py-[10px] px-[14px] bg-sand border-b border-ink/14">
            <SectionLoader label="Reloading leads…" />
          </div>
        </>
      )}
      <div
        className={cx('flex flex-col border-t border-ink/20', loading && dimWhileLoading)}
        aria-label="Submitted property leads"
      >
        {leads.length === 0 ? (
          <div className={emptyState}>
            {loading ? <SectionLoader label="Loading inquiries…" /> : 'No property inquiries match the current filters.'}
          </div>
        ) : (
          leads.map((lead) => (
            <LeadRow
              key={lead.id}
              lead={lead}
              active={selectedId === lead.id}
              confirming={confirmingId === lead.id}
              deleting={deletingId === lead.id}
              deleteDisabled={deletingId !== null}
              deleteError={confirmingId === lead.id ? deleteError : ''}
              onSelect={() => onSelect(lead.id)}
              onAskDelete={() => askDelete(lead.id)}
              onCancelDelete={cancelDelete}
              onConfirmDelete={() => void confirmDelete(lead.id)}
            />
          ))
        )}
      </div>
    </>
  );
}
