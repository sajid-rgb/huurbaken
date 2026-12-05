'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Logo, SectionLoader } from '@/components/Art';
import { siteHeader } from '@/components/Layout';
import { routeLoader } from '@/components/ui';
import { AdminLogin } from '@/components/admin/AdminLogin';
import { DashboardHeader } from '@/components/admin/DashboardHeader';
import { KpiStrip } from '@/components/admin/KpiStrip';
import { LeadDetail } from '@/components/admin/LeadDetail';
import { LeadFilters } from '@/components/admin/LeadFilters';
import { LeadList } from '@/components/admin/LeadList';
import { LeadPagination } from '@/components/admin/LeadPagination';
import { shell } from '@/components/admin/styles';
import { useLeadsAdmin } from '@/components/admin/useLeadsAdmin';

export default function AdminPage() {
  useEffect(() => {
    document.title = 'Acquisitions Portal — Huurbaken GmbH';
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = 'noindex, nofollow';
  }, []);

  const admin = useLeadsAdmin();
  // Lead whose details are open as a sheet on tablet/phone. Tied to an id, so the sheet closes
  // instead of silently switching leads when a filter, page change or delete replaces the selection.
  const [sheetLeadId, setSheetLeadId] = useState<string | null>(null);
  const closeSheet = useCallback(() => setSheetLeadId(null), []);

  if (!admin.authChecked) {
    return (
      <div className={shell}>
        <header className={siteHeader}>
          <Link href="/nl" aria-label="Huurbaken home">
            <Logo textClassName="phone:text-[12px]" />
          </Link>
        </header>
        <div className={routeLoader}>
          <SectionLoader label="Loading dashboard…" />
        </div>
      </div>
    );
  }

  if (!admin.token) {
    return <AdminLogin error={admin.authError} loading={admin.loading} onLogin={admin.login} />;
  }

  const { selected } = admin;

  return (
    <div className={shell}>
      <DashboardHeader
        source={admin.source}
        loading={admin.loading}
        onRefresh={admin.refresh}
        onSignOut={admin.signOut}
      />

      <main className="pt-9 px-[4vw] pb-16 w-full">
        <KpiStrip summary={admin.summary} loading={admin.loading} />

        <LeadFilters
          summary={admin.summary}
          query={admin.query}
          onQueryChange={admin.setQuery}
          statusFilter={admin.statusFilter}
          onStatusChange={admin.setStatusFilter}
          occupancyFilter={admin.occupancyFilter}
          onOccupancyChange={admin.setOccupancyFilter}
        />

        <section className="mt-[22px] grid grid-cols-[1.15fr_0.85fr] gap-6 items-start tablet:grid-cols-[1fr]">
          <div className="relative flex flex-col" aria-busy={admin.loading}>
            <LeadList
              leads={admin.leads}
              selectedId={selected?.id ?? null}
              loading={admin.loading}
              onSelect={(id) => {
                admin.setSelectedId(id);
                setSheetLeadId(id);
              }}
              deletingId={admin.deletingId}
              deleteError={admin.deleteError}
              onDelete={admin.deleteLead}
              onClearDeleteError={admin.clearDeleteError}
            />
            <LeadPagination
              total={admin.total}
              page={admin.page}
              pageSize={admin.pageSize}
              totalPages={admin.totalPages}
              loading={admin.loading}
              onPageChange={admin.setPage}
              onPageSizeChange={admin.setPageSize}
            />
          </div>

          <LeadDetail
            lead={selected}
            saving={!!selected && admin.savingId === selected.id}
            onStatusChange={(st) => selected && void admin.updateStatus(selected.id, st)}
            sheetOpen={!!selected && sheetLeadId === selected.id}
            onCloseSheet={closeSheet}
          />
        </section>
      </main>
    </div>
  );
}
