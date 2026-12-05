'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  LEAD_STATUSES,
  type LeadOccupancy,
  type LeadRecord,
  type LeadStatus,
  type LeadSummary,
  type ListLeadsResult,
} from '@/lib/leadsData';
import { Arrow, Logo, SectionLoader } from '@/components/Art';
import { CustomSelect } from '@/components/CustomSelect';

const TOKEN_KEY = 'hb-admin-token';

const EMPTY_SUMMARY: LeadSummary = {
  total: 0,
  newCount: 0,
  rentedCount: 0,
  vacantCount: 0,
  totalUnits: 0,
  totalRent: 0,
  byStatus: { new: 0, contacted: 0, offer: 0, closed: 0, lost: 0 },
};

const STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  offer: 'Offer sent',
  closed: 'Closed',
  lost: 'Lost',
};

const OCCUPANCY_LABELS: Record<LeadRecord['occupancy'], string> = {
  full: 'Fully rented',
  partial: 'Partly rented',
  vacant: 'Vacant',
};

const TYPE_LABELS: Record<LeadRecord['property_type'], string> = {
  apartments: 'Apartment / flat',
  house: 'Single-family home',
  building: 'Residential building',
  mixed: 'Mixed-use property',
};

const TIMELINE_LABELS: Record<string, string> = {
  asap: 'ASAP',
  m3: 'Within 3 months',
  m6: 'Within 6 months',
  explore: 'Just exploring',
};

const CONTACT_TIME_LABELS: Record<string, string> = {
  any: 'Any time',
  morning: 'Morning (9–12)',
  afternoon: 'Afternoon (12–17)',
  evening: 'Early evening (17–19)',
};

function fmtEuro(raw: string | number | null | undefined): string {
  if (raw === null || raw === undefined || raw === '') return '—';
  const n = typeof raw === 'number' ? raw : Number(String(raw).replace(/[^\d]/g, ''));
  if (!Number.isFinite(n) || n <= 0) return '—';
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(n);
}

function fmtDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function isPriority(lead: LeadRecord): boolean {
  return lead.units >= 5 || lead.timeline === 'asap';
}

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

  const [token, setToken] = useState<string>('');
  const [authChecked, setAuthChecked] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [summary, setSummary] = useState<LeadSummary>(EMPTY_SUMMARY);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [source, setSource] = useState<string>('postgres');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [occupancyFilter, setOccupancyFilter] = useState<'all' | LeadOccupancy>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const lastFetchedKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery((prev) => {
        if (prev !== query) setPage(1);
        return query;
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  const fetchLeads = useCallback(
    async (
      authToken: string,
      opts: { q: string; status: 'all' | LeadStatus; occupancy: 'all' | LeadOccupancy; page: number; pageSize: number },
      signal?: AbortSignal,
    ) => {
      setLoading(true);
      setAuthError('');
      const params = new URLSearchParams();
      if (opts.q.trim()) params.set('q', opts.q.trim());
      if (opts.status !== 'all') params.set('status', opts.status);
      if (opts.occupancy !== 'all') params.set('occupancy', opts.occupancy);
      params.set('page', String(opts.page));
      params.set('pageSize', String(opts.pageSize));

      const requestKey = `${authToken}|${params.toString()}`;
      try {
        const res = await fetch(`/api/leads?${params.toString()}`, {
          headers: { authorization: `Bearer ${authToken}` },
          signal,
        });
        if (res.status === 401) {
          try {
            sessionStorage.removeItem(TOKEN_KEY);
          } catch {
            /* ignore */
          }
          lastFetchedKeyRef.current = null;
          setToken('');
          setAuthError('Invalid passcode. Please try again.');
          return;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as ListLeadsResult;
        lastFetchedKeyRef.current = requestKey;
        setLeads(data.leads);
        setSummary(data.summary ?? EMPTY_SUMMARY);
        setTotal(data.total ?? data.leads.length);
        setTotalPages(data.totalPages ?? 1);
        if (data.page && data.page !== opts.page) setPage(data.page);
        setSource(data.source ?? 'postgres');
        setToken(authToken);
        try {
          sessionStorage.setItem(TOKEN_KEY, authToken);
        } catch {
          /* ignore */
        }
        setSelectedId((prev) => (prev && data.leads.some((l) => l.id === prev) ? prev : data.leads[0]?.id ?? null));
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        setAuthError('Unable to reach the leads API right now.');
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(TOKEN_KEY);
      if (saved) {
        void fetchLeads(saved, { q: '', status: 'all', occupancy: 'all', page: 1, pageSize: 10 }).finally(() =>
          setAuthChecked(true),
        );
        return;
      }
    } catch {
      /* ignore */
    }
    setAuthChecked(true);
  }, [fetchLeads]);

  useEffect(() => {
    if (!token) return;
    const params = new URLSearchParams();
    if (debouncedQuery.trim()) params.set('q', debouncedQuery.trim());
    if (statusFilter !== 'all') params.set('status', statusFilter);
    if (occupancyFilter !== 'all') params.set('occupancy', occupancyFilter);
    params.set('page', String(page));
    params.set('pageSize', String(pageSize));
    const key = `${token}|${params.toString()}`;
    if (lastFetchedKeyRef.current === key) return;

    const controller = new AbortController();
    void fetchLeads(
      token,
      { q: debouncedQuery, status: statusFilter, occupancy: occupancyFilter, page, pageSize },
      controller.signal,
    );
    return () => controller.abort();
  }, [token, debouncedQuery, statusFilter, occupancyFilter, page, pageSize, fetchLeads]);

  function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!passInput.trim()) return;
    void fetchLeads(passInput.trim(), {
      q: debouncedQuery,
      status: statusFilter,
      occupancy: occupancyFilter,
      page,
      pageSize,
    });
  }

  function signOut() {
    try {
      sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
    lastFetchedKeyRef.current = null;
    setToken('');
    setLeads([]);
    setSummary(EMPTY_SUMMARY);
    setTotal(0);
    setTotalPages(1);
    setPassInput('');
    setAuthError('');
  }

  async function updateStatus(id: string, status: LeadStatus) {
    if (!token) return;
    setSavingId(id);
    try {
      const res = await fetch('/api/leads', {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await fetchLeads(token, {
        q: debouncedQuery,
        status: statusFilter,
        occupancy: occupancyFilter,
        page,
        pageSize,
      });
    } catch {
      /* keep current UI state */
    } finally {
      setSavingId(null);
    }
  }

  const selected = leads.find((l) => l.id === selectedId) ?? leads[0] ?? null;
  const startItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endItem = Math.min(total, page * pageSize);

  if (!authChecked) {
    return (
      <div className="admin-shell">
        <header className="v2-nav">
          <Link href="/nl" aria-label="Huurbaken home">
            <Logo />
          </Link>
        </header>
        <div className="route-loader">
          <SectionLoader label="Loading dashboard…" />
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="admin-shell">
        <header className="v2-nav">
          <Link href="/nl" aria-label="Huurbaken home">
            <Logo />
          </Link>
          <Link href="/nl" className="outline-action">
            Back to website
            <Arrow />
          </Link>
        </header>

        <main className="admin-login-wrap">
          <form className="admin-login-card" onSubmit={handleLogin}>
            <p className="v2-eyebrow">
              <span />
              Huurbaken GmbH · Internal
            </p>
            <h1>Acquisitions Portal</h1>
            <p>
              Review property-owner inquiries, monthly rent rolls, and update acquisition status from first call to notary.
            </p>
            {authError && (
              <div className="alert" role="alert">
                {authError}
              </div>
            )}
            <label className="field-label" htmlFor="admin-passcode">
              Team passcode
              <input
                id="admin-passcode"
                type="password"
                autoComplete="current-password"
                placeholder="Enter passcode"
                value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
              />
            </label>
            <div className="admin-login-actions">
              <button type="submit" className="primary-action" disabled={loading}>
                {loading ? 'Signing in…' : 'Open dashboard'}
                <Arrow />
              </button>
            </div>
          </form>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <Link href="/nl" aria-label="Huurbaken home">
            <Logo />
          </Link>
          <span className="admin-pill">Acquisitions Portal</span>
          <span className="admin-source">
            {source === 'postgres' ? 'PostgreSQL Live' : 'Demo + Local Fallback (set DATABASE_URL for Postgres)'}
          </span>
        </div>
        <div className="admin-topbar-right">
          <button
            type="button"
            className="outline-action"
            onClick={() =>
              void fetchLeads(token, {
                q: debouncedQuery,
                status: statusFilter,
                occupancy: occupancyFilter,
                page,
                pageSize,
              })
            }
            disabled={loading}
          >
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <Link href="/nl" className="outline-action">
            Public site
            <Arrow />
          </Link>
          <button type="button" className="back-action" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>

      <main className="admin-main">
        <section className={`admin-kpis${loading ? ' is-loading' : ''}`} aria-label="Pipeline summary" aria-busy={loading}>
          {loading && <div className="section-bar" aria-hidden="true" />}
          <div>
            <span>Total inquiries</span>
            <strong>{summary.total}</strong>
            <small>{summary.newCount} awaiting first call</small>
          </div>
          <div>
            <span>Tenancy mix</span>
            <strong>
              {summary.rentedCount} / {summary.vacantCount}
            </strong>
            <small>rented vs. vacant</small>
          </div>
          <div>
            <span>Units in pipeline</span>
            <strong>{summary.totalUnits}</strong>
            <small>excluding lost deals</small>
          </div>
          <div>
            <span>Monthly rent roll</span>
            <strong>{fmtEuro(summary.totalRent)}</strong>
            <small>reported active rent</small>
          </div>
        </section>

        <section className="admin-controls" aria-label="Filter leads">
          <div className="admin-search">
            <label htmlFor="admin-q" className="sr-only">
              Search leads
            </label>
            <input
              id="admin-q"
              type="search"
              placeholder="Search owner, city, postcode, or HB-ref…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="admin-tabs" role="group" aria-label="Status filter">
            <button
              type="button"
              className={statusFilter === 'all' ? 'active' : ''}
              onClick={() => {
                setStatusFilter('all');
                setPage(1);
              }}
            >
              All ({summary.total})
            </button>
            {LEAD_STATUSES.map((st) => {
              const count = summary.byStatus[st] ?? 0;
              return (
                <button
                  type="button"
                  key={st}
                  className={statusFilter === st ? 'active' : ''}
                  onClick={() => {
                    setStatusFilter(st);
                    setPage(1);
                  }}
                >
                  {STATUS_LABELS[st]} ({count})
                </button>
              );
            })}
          </div>

          <div className="admin-occ-filter">
            <CustomSelect<'all' | LeadOccupancy>
              id="admin-occ"
              ariaLabel="Occupancy filter"
              variant="boxed"
              value={occupancyFilter}
              options={[
                { value: 'all', label: 'All occupancy' },
                { value: 'full', label: 'Fully rented' },
                { value: 'partial', label: 'Partly rented' },
                { value: 'vacant', label: 'Vacant' },
              ]}
              onChange={(next) => {
                setOccupancyFilter(next);
                setPage(1);
              }}
            />
          </div>
        </section>

        <section className="admin-workspace">
          <div className={`admin-list-col${loading ? ' is-loading' : ''}`} aria-busy={loading}>
            {loading && (
              <>
                <div className="section-bar" aria-hidden="true" />
                <div className="admin-list-loading">
                  <SectionLoader label="Reloading leads…" />
                </div>
              </>
            )}
            <div className="admin-list" aria-label="Submitted property leads">
              {leads.length === 0 ? (
                <div className="admin-empty">
                  {loading ? <SectionLoader label="Loading inquiries…" /> : 'No property inquiries match the current filters.'}
                </div>
              ) : (
                leads.map((lead) => {
                  const active = selected?.id === lead.id;
                  const ref = `HB-${lead.id.slice(0, 8).toUpperCase()}`;
                  return (
                    <button
                      type="button"
                      key={lead.id}
                      className={`admin-lead-row${active ? ' selected' : ''}`}
                      onClick={() => setSelectedId(lead.id)}
                    >
                      <div className="admin-row-top">
                        <span className="admin-ref">
                          {ref}
                          {isPriority(lead) && <em className="prio-tag">PRIO</em>}
                        </span>
                        <span className={`status-badge st-${lead.status}`}>{STATUS_LABELS[lead.status]}</span>
                      </div>
                      <div className="admin-row-main">
                        <strong>
                          {lead.first_name} {lead.last_name}
                        </strong>
                        <span>
                          {lead.postcode} {lead.house_number}
                          {lead.city ? `, ${lead.city}` : ''}
                        </span>
                      </div>
                      <div className="admin-row-meta">
                        <span>
                          {TYPE_LABELS[lead.property_type]} · {lead.units} {lead.units === 1 ? 'unit' : 'units'}
                        </span>
                        <span>{OCCUPANCY_LABELS[lead.occupancy]}</span>
                        <span>
                          {lead.occupancy !== 'vacant' && lead.monthly_rent
                            ? `${fmtEuro(lead.monthly_rent)}/mo`
                            : fmtEuro(lead.est_value)}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="admin-pagination" aria-label="Pagination">
              <div className="admin-page-info">
                <span>
                  {total === 0 ? '0 results' : `Showing ${startItem}–${endItem} of ${total}`}
                </span>
                <CustomSelect
                  id="admin-page-size"
                  ariaLabel="Rows per page"
                  variant="boxed"
                  value={String(pageSize)}
                  options={[
                    { value: '5', label: '5 / page' },
                    { value: '10', label: '10 / page' },
                    { value: '25', label: '25 / page' },
                    { value: '50', label: '50 / page' },
                  ]}
                  onChange={(next) => {
                    setPageSize(Number(next));
                    setPage(1);
                  }}
                />
              </div>
              <div className="admin-page-buttons">
                <button
                  type="button"
                  disabled={loading || page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <span>
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={loading || page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          <aside className="admin-detail" aria-label="Lead details">
            {selected ? (
              <>
                <div className="admin-detail-head">
                  <div>
                    <span className="admin-ref">
                      HB-{selected.id.slice(0, 8).toUpperCase()}
                      {isPriority(selected) && <em className="prio-tag">PRIO</em>}
                    </span>
                    <h2>
                      {selected.first_name} {selected.last_name}
                    </h2>
                    <small>Submitted {fmtDate(selected.created_at)}</small>
                  </div>
                  <span className={`status-badge st-${selected.status}`}>{STATUS_LABELS[selected.status]}</span>
                </div>

                <div className="admin-status-bar">
                  <div className="admin-status-head">
                    <span>Pipeline stage</span>
                    {savingId === selected.id && <SectionLoader label="Saving…" />}
                  </div>
                  <div className="admin-status-pills">
                    {LEAD_STATUSES.map((st) => (
                      <button
                        type="button"
                        key={st}
                        disabled={savingId === selected.id}
                        className={selected.status === st ? 'active' : ''}
                        onClick={() => void updateStatus(selected.id, st)}
                      >
                        {STATUS_LABELS[st]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="admin-detail-grid">
                  <div>
                    <span>Address</span>
                    <strong>
                      {selected.postcode} {selected.house_number}
                      {selected.city ? `, ${selected.city}` : ''}
                    </strong>
                  </div>
                  <div>
                    <span>Property & units</span>
                    <strong>
                      {TYPE_LABELS[selected.property_type]} · {selected.units} {selected.units === 1 ? 'unit' : 'units'}
                    </strong>
                  </div>
                  <div>
                    <span>Occupancy</span>
                    <strong>{OCCUPANCY_LABELS[selected.occupancy]}</strong>
                  </div>
                  <div>
                    <span>Monthly rent</span>
                    <strong>
                      {selected.occupancy === 'vacant' ? 'Vacant (no rent)' : `${fmtEuro(selected.monthly_rent)} / mo`}
                    </strong>
                  </div>
                  <div>
                    <span>Owner est. value</span>
                    <strong>{fmtEuro(selected.est_value)}</strong>
                  </div>
                  <div>
                    <span>Selling timeline</span>
                    <strong>{TIMELINE_LABELS[selected.timeline ?? ''] ?? 'Not specified'}</strong>
                  </div>
                  <div>
                    <span>Phone</span>
                    <strong>
                      <a href={`tel:${selected.phone}`}>{selected.phone}</a>
                    </strong>
                  </div>
                  <div>
                    <span>Email</span>
                    <strong>
                      <a href={`mailto:${selected.email}`}>{selected.email}</a>
                    </strong>
                  </div>
                  <div>
                    <span>Best time to call</span>
                    <strong>{CONTACT_TIME_LABELS[selected.contact_time] ?? selected.contact_time}</strong>
                  </div>
                  <div>
                    <span>Language</span>
                    <strong>{selected.locale.toUpperCase()}</strong>
                  </div>
                </div>

                {selected.message && (
                  <div className="admin-note-box">
                    <span>Owner notes</span>
                    <p>{selected.message}</p>
                  </div>
                )}
              </>
            ) : (
              <div className="admin-empty">Select a lead from the list to inspect full property and contact details.</div>
            )}
          </aside>
        </section>
      </main>
    </div>
  );
}
