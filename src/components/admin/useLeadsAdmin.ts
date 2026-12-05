'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { LeadOccupancy, LeadRecord, LeadStatus, LeadSummary, ListLeadsResult } from '@/lib/leadsData';

const TOKEN_KEY = 'hb-admin-token';

const AUTH_ERRORS: Record<number, string> = {
  401: 'Invalid passcode. Please try again.',
  429: 'Too many failed attempts. Please wait 15 minutes and try again.',
  503: 'The portal is disabled: ADMIN_PASSCODE is not configured on this server.',
};

export const EMPTY_SUMMARY: LeadSummary = {
  total: 0,
  newCount: 0,
  fullCount: 0,
  partialCount: 0,
  totalUnits: 0,
  totalRent: 0,
  byStatus: { new: 0, contacted: 0, offer: 0, closed: 0, lost: 0 },
};

export type StatusFilter = 'all' | LeadStatus;
export type OccupancyFilter = 'all' | LeadOccupancy;

type ListOptions = {
  q: string;
  status: StatusFilter;
  occupancy: OccupancyFilter;
  page: number;
  pageSize: number;
};

function storeToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage unavailable (private mode) */
  }
}

function buildParams(opts: ListOptions): URLSearchParams {
  const params = new URLSearchParams();
  if (opts.q.trim()) params.set('q', opts.q.trim());
  if (opts.status !== 'all') params.set('status', opts.status);
  if (opts.occupancy !== 'all') params.set('occupancy', opts.occupancy);
  params.set('page', String(opts.page));
  params.set('pageSize', String(opts.pageSize));
  return params;
}

/**
 * All state and API calls for the acquisitions portal: passcode session, lead list
 * with search / filters / pagination, selection and status updates.
 */
export function useLeadsAdmin() {
  const [token, setToken] = useState<string>('');
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [summary, setSummary] = useState<LeadSummary>(EMPTY_SUMMARY);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [source, setSource] = useState<string>('postgres');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [statusFilter, setStatusFilterState] = useState<StatusFilter>('all');
  const [occupancyFilter, setOccupancyFilterState] = useState<OccupancyFilter>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(10);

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

  const fetchLeads = useCallback(async (authToken: string, opts: ListOptions, signal?: AbortSignal) => {
    setLoading(true);
    setAuthError('');
    const params = buildParams(opts);
    const requestKey = `${authToken}|${params.toString()}`;
    try {
      const res = await fetch(`/api/leads?${params.toString()}`, {
        headers: { authorization: `Bearer ${authToken}` },
        signal,
      });
      if (res.status in AUTH_ERRORS) {
        storeToken(null);
        lastFetchedKeyRef.current = null;
        setToken('');
        setAuthError(AUTH_ERRORS[res.status]);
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
      storeToken(authToken);
      setSelectedId((prev) => (prev && data.leads.some((l) => l.id === prev) ? prev : data.leads[0]?.id ?? null));
    } catch (err) {
      if ((err as { name?: string })?.name === 'AbortError') return;
      setAuthError('Unable to reach the leads API right now.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  // Resume a session saved earlier in this tab.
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

  const currentOptions: ListOptions = {
    q: debouncedQuery,
    status: statusFilter,
    occupancy: occupancyFilter,
    page,
    pageSize,
  };

  // Refetch whenever the filters or page change (skipping a request that was just made).
  useEffect(() => {
    if (!token) return;
    const opts = { q: debouncedQuery, status: statusFilter, occupancy: occupancyFilter, page, pageSize };
    const key = `${token}|${buildParams(opts).toString()}`;
    if (lastFetchedKeyRef.current === key) return;

    const controller = new AbortController();
    void fetchLeads(token, opts, controller.signal);
    return () => controller.abort();
  }, [token, debouncedQuery, statusFilter, occupancyFilter, page, pageSize, fetchLeads]);

  function login(passcode: string) {
    if (!passcode.trim()) return;
    void fetchLeads(passcode.trim(), currentOptions);
  }

  function refresh() {
    void fetchLeads(token, currentOptions);
  }

  function signOut() {
    storeToken(null);
    lastFetchedKeyRef.current = null;
    setToken('');
    setLeads([]);
    setSummary(EMPTY_SUMMARY);
    setTotal(0);
    setTotalPages(1);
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
      await fetchLeads(token, currentOptions);
    } catch {
      /* keep current UI state */
    } finally {
      setSavingId(null);
    }
  }

  /** Permanently delete a lead, then reload the current page (the server clamps the page if it shrank). */
  async function deleteLead(id: string): Promise<boolean> {
    if (!token) return false;
    setDeletingId(id);
    setDeleteError('');
    try {
      const res = await fetch(`/api/leads?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { authorization: `Bearer ${token}` },
      });
      // 404 means it is already gone: treat as success and refresh.
      if (!res.ok && res.status !== 404) throw new Error(`HTTP ${res.status}`);
      setSelectedId((prev) => (prev === id ? null : prev));
      await fetchLeads(token, currentOptions);
      return true;
    } catch {
      setDeleteError('Could not delete this lead. Please try again.');
      return false;
    } finally {
      setDeletingId(null);
    }
  }

  // Changing a filter or the page size always goes back to page 1.
  function setStatusFilter(next: StatusFilter) {
    setStatusFilterState(next);
    setPage(1);
  }
  function setOccupancyFilter(next: OccupancyFilter) {
    setOccupancyFilterState(next);
    setPage(1);
  }
  function setPageSize(next: number) {
    setPageSizeState(next);
    setPage(1);
  }

  const selected = leads.find((l) => l.id === selectedId) ?? leads[0] ?? null;

  return {
    token,
    authChecked,
    authError,
    loading,
    savingId,
    leads,
    summary,
    total,
    totalPages,
    source,
    selected,
    setSelectedId,
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    occupancyFilter,
    setOccupancyFilter,
    page,
    setPage,
    pageSize,
    setPageSize,
    login,
    refresh,
    signOut,
    updateStatus,
    deletingId,
    deleteError,
    clearDeleteError: () => setDeleteError(''),
    deleteLead,
  };
}
