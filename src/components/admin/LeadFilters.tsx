'use client';

import { LEAD_STATUSES, type LeadSummary } from '@/lib/leadsData';
import { CustomSelect } from '@/components/CustomSelect';
import { cx } from '@/components/ui';
import { STATUS_LABELS } from './format';
import { toggleButton } from './styles';
import type { OccupancyFilter, StatusFilter } from './useLeadsAdmin';

const tabButton = 'border py-2 px-3 text-[13px] font-medium cursor-pointer';
const tabIdle = 'border-ink/20 bg-white text-ink';

/** Search box, status tabs with counts, and the occupancy dropdown. */
export function LeadFilters({
  summary,
  query,
  onQueryChange,
  statusFilter,
  onStatusChange,
  occupancyFilter,
  onOccupancyChange,
}: {
  summary: LeadSummary;
  query: string;
  onQueryChange: (q: string) => void;
  statusFilter: StatusFilter;
  onStatusChange: (s: StatusFilter) => void;
  occupancyFilter: OccupancyFilter;
  onOccupancyChange: (o: OccupancyFilter) => void;
}) {
  return (
    <section
      className="mt-6 flex items-center gap-4 flex-wrap tablet:flex-col tablet:items-stretch tablet:gap-3"
      aria-label="Filter leads"
    >
      <div className="flex-1 min-w-[240px] tablet:flex-[1_1_100%] tablet:min-w-0">
        <label htmlFor="admin-q" className="sr-only">
          Search leads
        </label>
        <input
          id="admin-q"
          type="search"
          placeholder="Search owner, city, postcode, or HB-ref…"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="w-full border border-ink/22 bg-white py-[10px] px-[14px] text-[14px] text-ink outline-none focus:border-orange"
        />
      </div>

      <div className="flex gap-[6px] flex-wrap" role="group" aria-label="Status filter">
        <button
          type="button"
          className={cx(tabButton, toggleButton(statusFilter === 'all', tabIdle))}
          onClick={() => onStatusChange('all')}
        >
          All ({summary.total})
        </button>
        {LEAD_STATUSES.map((st) => (
          <button
            type="button"
            key={st}
            className={cx(tabButton, toggleButton(statusFilter === st, tabIdle))}
            onClick={() => onStatusChange(st)}
          >
            {STATUS_LABELS[st]} ({summary.byStatus[st] ?? 0})
          </button>
        ))}
      </div>

      <div className="flex-[0_0_auto] min-w-[170px] tablet:w-full tablet:min-w-0">
        <CustomSelect<OccupancyFilter>
          id="admin-occ"
          ariaLabel="Occupancy filter"
          variant="boxed"
          value={occupancyFilter}
          options={[
            { value: 'all', label: 'All occupancy' },
            { value: 'full', label: 'Fully rented' },
            { value: 'partial', label: 'Partly rented' },
          ]}
          onChange={onOccupancyChange}
        />
      </div>
    </section>
  );
}
