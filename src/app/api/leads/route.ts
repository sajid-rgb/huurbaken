import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';
import { deleteLead, listLeads, updateLeadStatus } from '@/lib/db';
import { LEAD_OCCUPANCIES, LEAD_STATUSES, type LeadOccupancy, type LeadStatus } from '@/lib/leadsData';
import { ADMIN_AUTH_STATUS, checkAdmin } from '@/lib/server/adminAuth';
import { isSameOrigin, json, log } from '@/lib/server/http';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_QUERY = 120;

const isStatus = (v: string): v is LeadStatus => (LEAD_STATUSES as readonly string[]).includes(v);
const isOccupancy = (v: string): v is LeadOccupancy => (LEAD_OCCUPANCIES as readonly string[]).includes(v);

function positiveInt(raw: string | null, fallback: number, max = Number.MAX_SAFE_INTEGER): number {
  const n = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(n) && n > 0 ? Math.min(max, n) : fallback;
}

async function authorize(req: NextRequest) {
  const result = await checkAdmin(req);
  return result === 'ok' ? null : json(ADMIN_AUTH_STATUS[result], { ok: false, error: result });
}

export async function GET(req: NextRequest) {
  const denied = await authorize(req);
  if (denied) return denied;

  const sp = req.nextUrl.searchParams;
  const status = sp.get('status')?.trim() || 'all';
  const occupancy = sp.get('occupancy')?.trim() || 'all';

  if (status !== 'all' && !isStatus(status)) return json(400, { ok: false, error: 'invalid_status_filter' });
  if (occupancy !== 'all' && !isOccupancy(occupancy)) return json(400, { ok: false, error: 'invalid_occupancy_filter' });

  try {
    const result = await listLeads({
      q: (sp.get('q') ?? '').trim().slice(0, MAX_QUERY),
      status: status as LeadStatus | 'all',
      occupancy: occupancy as LeadOccupancy | 'all',
      page: positiveInt(sp.get('page'), 1),
      pageSize: positiveInt(sp.get('pageSize'), 10, 100),
    });
    return json(200, { ok: true, ...result });
  } catch (err) {
    const reqId = crypto.randomUUID();
    log('error', reqId, 'leads read failed', { err: String(err) });
    return json(500, { ok: false, error: 'db_read_failed' }, reqId);
  }
}

export async function PATCH(req: NextRequest) {
  if (!isSameOrigin(req)) return json(403, { ok: false, error: 'forbidden' });
  const denied = await authorize(req);
  if (denied) return denied;

  let body: { id?: unknown; status?: unknown };
  try {
    body = (await req.json()) as { id?: unknown; status?: unknown };
  } catch {
    return json(400, { ok: false, error: 'invalid_json' });
  }

  const id = typeof body.id === 'string' ? body.id.trim() : '';
  const status = typeof body.status === 'string' ? body.status : '';
  if (!UUID_RE.test(id) || !isStatus(status)) {
    return json(400, { ok: false, error: 'invalid_payload' });
  }

  try {
    const updated = await updateLeadStatus(id, status);
    if (!updated) return json(404, { ok: false, error: 'not_found' });
    return json(200, { ok: true, lead: updated });
  } catch (err) {
    const reqId = crypto.randomUUID();
    log('error', reqId, 'lead update failed', { leadId: id, err: String(err) });
    return json(500, { ok: false, error: 'db_update_failed' }, reqId);
  }
}

export async function DELETE(req: NextRequest) {
  if (!isSameOrigin(req)) return json(403, { ok: false, error: 'forbidden' });
  const denied = await authorize(req);
  if (denied) return denied;

  const id = req.nextUrl.searchParams.get('id')?.trim() ?? '';
  if (!UUID_RE.test(id)) return json(400, { ok: false, error: 'invalid_id' });

  try {
    const deleted = await deleteLead(id);
    if (!deleted) return json(404, { ok: false, error: 'not_found' });
    log('info', crypto.randomUUID(), 'lead deleted', { leadId: id });
    return json(200, { ok: true, id });
  } catch (err) {
    const reqId = crypto.randomUUID();
    log('error', reqId, 'lead delete failed', { leadId: id, err: String(err) });
    return json(500, { ok: false, error: 'db_delete_failed' }, reqId);
  }
}
