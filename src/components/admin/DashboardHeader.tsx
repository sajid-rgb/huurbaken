'use client';

import Link from 'next/link';
import { Arrow, Logo } from '@/components/Art';
import { backAction, outlineAction } from '@/components/ui';

/** Dark top bar of the signed-in dashboard. */
export function DashboardHeader({
  source,
  loading,
  onRefresh,
  onSignOut,
}: {
  source: string;
  loading: boolean;
  onRefresh: () => void;
  onSignOut: () => void;
}) {
  return (
    <header className="min-h-[76px] py-3 px-[4vw] bg-forest text-white flex items-center justify-between gap-5 flex-wrap">
      <div className="flex items-center gap-[14px] flex-wrap">
        <Link href="/nl" aria-label="Huurbaken home">
          <Logo mark="light" />
        </Link>
        <span className="py-1 px-[10px] bg-white/12 text-lime text-[11.5px] uppercase tracking-[0.1em] font-semibold">
          Acquisitions Portal
        </span>
        {source !== 'postgres' && (
          <span className="text-[13px] text-mint">Demo + Local Fallback (set DATABASE_URL for Postgres)</span>
        )}
      </div>
      <div className="flex items-center gap-[14px] flex-wrap">
        <button type="button" className={outlineAction('dark')} onClick={onRefresh} disabled={loading}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
        <Link href="/nl" className={outlineAction('dark')}>
          Public site
          <Arrow />
        </Link>
        <button type="button" className={backAction('dark')} onClick={onSignOut}>
          Sign out
        </button>
      </div>
    </header>
  );
}
