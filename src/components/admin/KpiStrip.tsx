'use client';

import type { LeadSummary } from '@/lib/leadsData';
import { cx, sectionBar } from '@/components/ui';
import { fmtEuro } from './format';
import { dimWhileLoading, kpiCell } from './styles';

/** Four pipeline totals across the top of the dashboard. */
export function KpiStrip({ summary, loading }: { summary: LeadSummary; loading: boolean }) {
  const kpis: Array<[string, string | number, string]> = [
    ['Total inquiries', summary.total, `${summary.newCount} awaiting first call`],
    ['Tenancy mix', `${summary.fullCount} / ${summary.partialCount}`, 'fully vs. partly rented'],
    ['Units in pipeline', summary.totalUnits, 'excluding lost deals'],
    ['Monthly rent roll', fmtEuro(summary.totalRent), 'reported active rent'],
  ];

  return (
    <section
      className="relative grid grid-cols-[repeat(4,1fr)] bg-sand border border-ink/14 tablet:grid-cols-[1fr_1fr]"
      aria-label="Pipeline summary"
      aria-busy={loading}
    >
      {/* The bar also picks up the cell padding, as it always has (every child div was styled as a cell). */}
      {loading && <div className={cx(sectionBar, kpiCell)} aria-hidden="true" />}
      {kpis.map(([label, value, note]) => (
        <div key={label} className={cx(kpiCell, loading && dimWhileLoading)}>
          <span className="text-[12px] uppercase tracking-[0.08em] text-muted font-semibold">{label}</span>
          <strong className="font-serif text-[32px] font-normal leading-[1.1]">{value}</strong>
          <small className="text-[13px] text-muted">{note}</small>
        </div>
      ))}
    </section>
  );
}
