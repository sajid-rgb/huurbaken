export const LEAD_STATUSES = ['new', 'contacted', 'offer', 'closed', 'lost'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_OCCUPANCIES = ['full', 'partial', 'vacant'] as const;
export type LeadOccupancy = (typeof LEAD_OCCUPANCIES)[number];

export interface LeadSummary {
  total: number;
  newCount: number;
  rentedCount: number;
  vacantCount: number;
  totalUnits: number;
  totalRent: number;
  byStatus: Record<LeadStatus, number>;
}

export interface ListLeadsQuery {
  q?: string;
  status?: LeadStatus | 'all';
  occupancy?: LeadOccupancy | 'all';
  page?: number;
  pageSize?: number;
}

export interface ListLeadsResult {
  leads: LeadRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  summary: LeadSummary;
  source: 'postgres' | 'local-fallback';
}

export interface LeadRecord {
  id: string;
  created_at: string;
  status: LeadStatus;
  locale: 'nl' | 'en';
  property_type: 'house' | 'apartments' | 'building' | 'mixed';
  postcode: string;
  house_number: string;
  city: string | null;
  units: number;
  occupancy: 'full' | 'partial' | 'vacant';
  est_value: string | null;
  monthly_rent: string | null;
  timeline: string | null;
  message: string | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  contact_time: string;
  consent_at: string;
  utm?: Record<string, string> | null;
  ip_hash?: string;
}
