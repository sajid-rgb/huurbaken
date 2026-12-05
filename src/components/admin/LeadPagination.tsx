'use client';

import { CustomSelect } from '@/components/CustomSelect';

const pageButton =
  'border border-ink/22 bg-white text-ink py-[6px] px-3 text-[13.5px] font-medium cursor-pointer [&:hover:not(:disabled)]:bg-sand disabled:opacity-45 disabled:cursor-not-allowed';

const PAGE_SIZES = ['5', '10', '25', '50'];

/** Result count, rows-per-page selector and previous / next buttons. */
export function LeadPagination({
  total,
  page,
  pageSize,
  totalPages,
  loading,
  onPageChange,
  onPageSizeChange,
}: {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  loading: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}) {
  const startItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(total, page * pageSize);

  return (
    <div
      className="mt-[14px] flex items-center justify-between gap-3 flex-wrap text-[13.5px] text-muted tablet:flex-col tablet:items-stretch tablet:gap-[10px]"
      aria-label="Pagination"
    >
      <div className="flex items-center gap-[10px] tablet:justify-between tablet:w-full">
        <span>{total === 0 ? '0 results' : `Showing ${startItem}–${endItem} of ${total}`}</span>
        <CustomSelect
          id="admin-page-size"
          ariaLabel="Rows per page"
          variant="boxed"
          size="sm"
          className="w-auto min-w-[112px]"
          menuClassName="min-w-[136px]"
          value={String(pageSize)}
          options={PAGE_SIZES.map((n) => ({ value: n, label: `${n} / page` }))}
          onChange={(next) => onPageSizeChange(Number(next))}
        />
      </div>
      <div className="flex items-center gap-2 tablet:justify-between tablet:w-full">
        <button
          type="button"
          className={pageButton}
          disabled={loading || page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          Previous
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          className={pageButton}
          disabled={loading || page >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        >
          Next
        </button>
      </div>
    </div>
  );
}
