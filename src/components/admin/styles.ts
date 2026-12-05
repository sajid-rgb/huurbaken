import type { LeadStatus } from '@/lib/leadsData';

export const STATUS_BADGE: Record<LeadStatus, string> = {
  new: 'bg-lime text-forest',
  contacted: 'bg-[#dbe6ef] text-[#173549]',
  offer: 'bg-[#f5dfd3] text-[#823115]',
  closed: 'bg-forest text-white',
  lost: 'bg-[#e3e5e2] text-[#5c6662]',
};

export const shell = 'min-h-screen bg-paper flex flex-col';
export const statusBadge = 'py-1 px-[9px] text-[11.5px] uppercase tracking-[0.07em] font-semibold';
export const leadRefCls =
  'font-brand text-[12px] tracking-[0.08em] text-muted font-semibold inline-flex items-center gap-2';
export const prioTag = 'not-italic py-[2px] px-[7px] bg-orange text-white text-[11px] tracking-[0.06em]';
export const kpiCell =
  'py-[22px] px-6 border-r border-ink/14 flex flex-col gap-1 last:border-r-0 tablet:even:border-r-0 tablet:[&:nth-child(n+3)]:border-t';
export const detailLabel = 'text-[12px] uppercase tracking-[0.08em] text-muted';
export const emptyState = 'py-9 px-6 bg-sand text-muted text-[14px] text-center';
export const dimWhileLoading = 'opacity-60 transition-opacity duration-150 ease-[ease]';
export const rowLine = 'flex items-center justify-between gap-3 flex-wrap';

/** Filled when active, otherwise the given idle colours. */
export function toggleButton(active: boolean, idle: string): string {
  return active ? 'bg-forest text-white border-forest' : idle;
}
