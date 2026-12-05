import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { createLead } from '@/lib/db';
import { leadSchema, type LeadPayload } from '@/lib/leadSchema';
import type { LeadRecord } from '@/lib/leadsData';

const MAX_BODY = 10_000;
const RATE_LIMIT = 5;
const RATE_WINDOW_S = 3600;

const env = (k: string) => process.env[k]?.trim() || undefined;

function json(status: number, body: unknown, reqId: string) {
  return NextResponse.json(body, {
    status,
    headers: { 'cache-control': 'no-store', 'x-request-id': reqId },
  });
}

function log(level: 'info' | 'warn' | 'error', reqId: string, msg: string, extra: Record<string, unknown> = {}) {
  console[level](JSON.stringify({ level, reqId, msg, ...extra, ts: new Date().toISOString() }));
}

function sha256(s: string): string {
  return crypto.createHash('sha256').update(s).digest('hex');
}

const memHits = new Map<string, number[]>();
async function isRateLimited(key: string): Promise<boolean> {
  const url = env('UPSTASH_REDIS_REST_URL');
  const token = env('UPSTASH_REDIS_REST_TOKEN');
  if (url && token) {
    const res = await fetch(`${url}/pipeline`, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify([['INCR', `rl:lead:${key}`], ['EXPIRE', `rl:lead:${key}`, String(RATE_WINDOW_S), 'NX']]),
    });
    if (!res.ok) return false;
    const [[, count]] = (await res.json()) as [[unknown, number]];
    return Number(count) > RATE_LIMIT;
  }
  const now = Date.now();
  const hits = (memHits.get(key) ?? []).filter((t) => now - t < RATE_WINDOW_S * 1000);
  hits.push(now);
  memHits.set(key, hits);
  return hits.length > RATE_LIMIT;
}

async function verifyTurnstile(token: string | undefined, ip: string): Promise<boolean> {
  const secret = env('TURNSTILE_SECRET');
  if (!secret) return true;
  if (!token) return false;
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

function normalize(d: LeadPayload, ipHash: string): LeadRecord {
  const digits = (s?: string) => (s ? s.replace(/[^\d]/g, '') || null : null);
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
    city: d.city || null,
    units: Number(d.units),
    occupancy: d.occupancy,
    est_value: digits(d.estValue),
    monthly_rent: digits(d.monthlyRent),
    timeline: d.timeline || null,
    message: d.message || null,
    first_name: d.firstName,
    last_name: d.lastName,
    email: d.email.toLowerCase(),
    phone: d.phone.replace(/[^\d+]/g, ''),
    contact_time: d.contactTime,
    consent_at: now,
    utm: d.utm ?? null,
    ip_hash: ipHash,
  };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

async function sendMail(to: string, subject: string, html: string, replyTo?: string) {
  const key = env('RESEND_API_KEY');
  if (!key) return;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env('MAIL_FROM') ?? 'Huurbaken <noreply@huurbaken.example>', to, subject, html, reply_to: replyTo }),
  });
  if (!res.ok) throw new Error(`resend ${res.status}`);
}

async function notify(lead: LeadRecord) {
  const team = env('LEAD_NOTIFY_EMAIL');
  const rows = Object.entries({
    Type: lead.property_type,
    Adres: `${lead.postcode} ${lead.house_number} ${lead.city ?? ''}`,
    Eenheden: lead.units,
    Verhuurd: lead.occupancy,
    Waarde: lead.est_value ?? '—',
    Huur: lead.monthly_rent ?? '—',
    Termijn: lead.timeline ?? '—',
    Naam: `${lead.first_name} ${lead.last_name}`,
    Telefoon: lead.phone,
    Bellen: lead.contact_time,
    Bericht: lead.message ?? '—',
  })
    .map(([k, v]) => `<tr><td style="color:#50635d;padding:4px 16px 4px 0">${k}</td><td>${esc(String(v))}</td></tr>`)
    .join('');

  const priority = lead.units >= 5 || lead.timeline === 'asap' ? '[PRIO] ' : '';
  const jobs: Promise<unknown>[] = [];
  if (team) {
    jobs.push(
      sendMail(
        team,
        `${priority}Nieuwe lead: ${lead.units}× ${lead.property_type}, ${lead.postcode}`,
        `<table style="font-family:sans-serif;font-size:14px">${rows}</table>`,
        lead.email,
      ),
    );
  }
  const nl = lead.locale === 'nl';
  jobs.push(
    sendMail(
      lead.email,
      nl ? 'We hebben uw aanvraag ontvangen — Huurbaken' : 'We received your request — Huurbaken',
      `<div style="font-family:sans-serif;font-size:15px;color:#142b25;max-width:520px">
        <p>${nl ? 'Beste' : 'Dear'} ${esc(lead.first_name)},</p>
        <p>${nl ? 'Dank voor uw aanvraag. Een van onze aankopers belt u binnen één werkdag.' : 'Thank you for your request. One of our buyers will call you within one working day.'}</p>
        <p style="color:#50635d">Huurbaken GmbH · +31 30 207 41 90</p></div>`,
    ),
  );
  const results = await Promise.allSettled(jobs);
  const failed = results.filter((r) => r.status === 'rejected');
  if (failed.length) throw new Error(`${failed.length} email(s) failed`);
}

export async function POST(req: NextRequest) {
  const reqId = crypto.randomUUID();
  const raw = await req.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false, error: 'too_large' }, reqId);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json(400, { ok: false, error: 'invalid_json' }, reqId);
  }

  if (body && typeof body === 'object' && 'website' in body && (body as { website?: unknown }).website) {
    log('warn', reqId, 'honeypot triggered');
    return json(200, { ok: true }, reqId);
  }

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return json(400, { ok: false, error: 'validation', fields: parsed.error.flatten().fieldErrors }, reqId);
  }

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  const ipHash = sha256(ip + (env('IP_SALT') ?? 'dev-salt'));

  if (await isRateLimited(ipHash)) {
    log('warn', reqId, 'rate limited', { ipHash: ipHash.slice(0, 12) });
    return json(429, { ok: false, error: 'rate_limited' }, reqId);
  }

  if (!(await verifyTurnstile(parsed.data.turnstileToken, ip))) {
    return json(403, { ok: false, error: 'bot_check_failed' }, reqId);
  }

  const lead = normalize(parsed.data, ipHash);
  try {
    const stored = await createLead(lead);
    log('info', reqId, 'lead accepted', { leadId: lead.id, source: stored.source, units: lead.units, locale: lead.locale });
  } catch (e) {
    log('error', reqId, 'store failed', { err: String(e) });
    return json(500, { ok: false, error: 'server' }, reqId);
  }

  try {
    await notify(lead);
  } catch (e) {
    log('error', reqId, 'notify failed', { leadId: lead.id, err: String(e) });
  }

  return json(201, { ok: true, id: lead.id }, reqId);
}
