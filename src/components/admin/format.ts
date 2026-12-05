import type { LeadRecord, LeadStatus } from '@/lib/leadsData';

export const STATUS_LABELS: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  offer: 'Offer sent',
  closed: 'Closed',
  lost: 'Lost',
};

export const OCCUPANCY_LABELS: Record<LeadRecord['occupancy'], string> = {
  full: 'Fully rented',
  partial: 'Partly rented',
};

export const TYPE_LABELS: Record<LeadRecord['property_type'], string> = {
  apartments: 'Apartment / flat',
  house: 'Single-family home',
  building: 'Residential building',
  mixed: 'Mixed-use property',
};

export const TIMELINE_LABELS: Record<string, string> = {
  asap: 'ASAP',
  m3: 'Within 3 months',
  m6: 'Within 6 months',
  explore: 'Just exploring',
};

export const CONTACT_TIME_LABELS: Record<string, string> = {
  any: 'Any time',
  morning: 'Morning (9–12)',
  afternoon: 'Afternoon (12–17)',
  evening: 'Early evening (17–19)',
};

export function fmtEuro(raw: string | number | null | undefined): string {
  if (raw === null || raw === undefined || raw === '') return '—';
  const n = typeof raw === 'number' ? raw : Number(String(raw).replace(/[^\d]/g, ''));
  if (!Number.isFinite(n) || n <= 0) return '—';
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(n);
}

export function fmtDate(iso: string): string {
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

/** Short public reference shown to owners, e.g. HB-1A2B3C4D. */
export function leadRefOf(id: string): string {
  return `HB-${id.slice(0, 8).toUpperCase()}`;
}

export function unitWord(units: number): string {
  return units === 1 ? 'unit' : 'units';
}

/** Large deals or owners who want to sell right away get called first. */
export function isPriority(lead: LeadRecord): boolean {
  return lead.units >= 5 || lead.timeline === 'asap';
}
