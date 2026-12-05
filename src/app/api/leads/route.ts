import { NextRequest, NextResponse } from 'next/server';
import { listLeads, updateLeadStatus } from '@/lib/db';
import { LEAD_OCCUPANCIES, LEAD_STATUSES, type LeadOccupancy, type LeadStatus } from '@/lib/leadsData';

const env = (k: string) => process.env[k]?.trim() || undefined;

function json(status: number, body: unknown) {
  return NextResponse.json(body, {
    status,
    headers: { 'cache-control': 'no-store' },
  });
}

function isAuthorized(req: NextRequest): boolean {
  const expected = env('ADMIN_PASSCODE') ?? '123456';
  const auth = req.headers.get('authorization') ?? '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  return token.length > 0 && token === expected;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return json(401, { ok: false, error: 'unauthorized' });

  const sp = req.nextUrl.searchParams;
  const q = sp.get('q')?.trim() ?? '';
  const rawStatus = sp.get('status')?.trim() || 'all';
  const rawOccupancy = sp.get('occupancy')?.trim() || 'all';

  if (rawStatus !== 'all' && !LEAD_STATUSES.includes(rawStatus as LeadStatus)) {
    return json(400, { ok: false, error: 'invalid_status_filter' });
  }
  if (rawOccupancy !== 'all' && !LEAD_OCCUPANCIES.includes(rawOccupancy as LeadOccupancy)) {
    return json(400, { ok: false, error: 'invalid_occupancy_filter' });
  }

  const pageRaw = Number.parseInt(sp.get('page') ?? '1', 10);
  const pageSizeRaw = Number.parseInt(sp.get('pageSize') ?? '10', 10);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const pageSize = Number.isFinite(pageSizeRaw) && pageSizeRaw > 0 ? Math.min(100, pageSizeRaw) : 10;

  try {
    const result = await listLeads({
      q,
      status: rawStatus as LeadStatus | 'all',
      occupancy: rawOccupancy as LeadOccupancy | 'all',
      page,
      pageSize,
    });
    return json(200, { ok: true, ...result });
  } catch (err) {
    return json(500, { ok: false, error: 'db_read_failed', detail: String(err) });
  }
}

export async function PATCH(req: NextRequest) {
  if (!isAuthorized(req)) return json(401, { ok: false, error: 'unauthorized' });

  let body: { id?: unknown; status?: unknown };
  try {
    body = (await req.json()) as { id?: unknown; status?: unknown };
  } catch {
    return json(400, { ok: false, error: 'invalid_json' });
  }

  const id = typeof body.id === 'string' ? body.id.trim() : '';
  const status = typeof body.status === 'string' ? (body.status as LeadStatus) : null;
  if (!id || !status || !LEAD_STATUSES.includes(status)) {
    return json(400, { ok: false, error: 'invalid_payload' });
  }

  try {
    const updated = await updateLeadStatus(id, status);
    if (!updated) return json(404, { ok: false, error: 'not_found' });
    return json(200, { ok: true, lead: updated });
  } catch (err) {
    return json(500, { ok: false, error: 'db_update_failed', detail: String(err) });
  }
}
