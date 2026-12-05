import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';
import { createLead } from '@/lib/db';
import { leadSchema, type LeadPayload } from '@/lib/leadSchema';
import type { LeadRecord } from '@/lib/leadsData';
import { parseEuroAmount } from '@/lib/money';
import { ipHash, isSameOrigin, json, log } from '@/lib/server/http';
import { notifyNewLead } from '@/lib/server/notify';
import { hit } from '@/lib/server/rateLimit';

const MAX_BODY = 10_000;
const LEAD_LIMIT = { bucket: 'lead', max: 5, windowSeconds: 3600 };

function normalize(d: LeadPayload, hashedIp: string): LeadRecord {
  const euros = (s?: string) => {
    const n = parseEuroAmount(s);
    return n === null ? null : String(n);
  };
  const pc = d.postcode.replace(/\s+/g, '').toUpperCase();
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    created_at: now,
    status: 'new',
    locale: d.locale,
    property_type: d.propertyType,
    postcode: /^\d{4}[A-Z]{2}$/.test(pc) ? `${pc.slice(0, 4)} ${pc.slice(4)}` : pc,
    house_number: d.houseNumber,
    city: d.city,
    units: Number(d.units),
    occupancy: d.occupancy,
    est_value: euros(d.estValue),
    monthly_rent: euros(d.monthlyRent),
    timeline: d.timeline,
    message: d.message || null,
    first_name: d.firstName,
    last_name: d.lastName,
    email: d.email.toLowerCase(),
    phone: d.phone.replace(/[^\d+]/g, ''),
    contact_time: d.contactTime,
    consent_at: now,
    utm: d.utm ?? null,
    ip_hash: hashedIp,
  };
}

export async function POST(req: NextRequest) {
  const reqId = crypto.randomUUID();

  if (!isSameOrigin(req)) return json(403, { ok: false, error: 'forbidden' }, reqId);
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) {
    return json(415, { ok: false, error: 'unsupported_media_type' }, reqId);
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false, error: 'too_large' }, reqId);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: 'invalid_json' }, reqId);
  }

  // Honeypot: pretend success so bots don't learn they were caught.
  if (body && typeof body === 'object' && (body as { website?: unknown }).website) {
    log('warn', reqId, 'honeypot triggered');
    return json(200, { ok: true }, reqId);
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return json(400, { ok: false, error: 'validation', fields: parsed.error.flatten().fieldErrors }, reqId);
  }

  const hashedIp = ipHash(req);
  if (await hit(hashedIp, LEAD_LIMIT)) {
    log('warn', reqId, 'rate limited', { ipHash: hashedIp.slice(0, 12) });
    return json(429, { ok: false, error: 'rate_limited' }, reqId);
  }

  const lead = normalize(parsed.data, hashedIp);
  try {
    const stored = await createLead(lead);
    log('info', reqId, 'lead accepted', { leadId: lead.id, source: stored.source, units: lead.units, locale: lead.locale });
  } catch (e) {
    log('error', reqId, 'store failed', { err: String(e) });
    return json(500, { ok: false, error: 'server' }, reqId);
  }

  try {
    await notifyNewLead(lead);
  } catch (e) {
    log('error', reqId, 'notify failed', { leadId: lead.id, err: String(e) });
  }

  return json(201, { ok: true, id: lead.id }, reqId);
}
