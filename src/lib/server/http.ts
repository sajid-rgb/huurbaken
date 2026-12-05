import 'server-only';
import crypto from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';

/** Read a trimmed env var; empty strings count as unset. */
export const env = (key: string): string | undefined => process.env[key]?.trim() || undefined;

export const isProduction = process.env.NODE_ENV === 'production';

export function json(status: number, body: unknown, reqId?: string) {
  const headers: Record<string, string> = { 'cache-control': 'no-store' };
  if (reqId) headers['x-request-id'] = reqId;
  return NextResponse.json(body, { status, headers });
}

type Level = 'info' | 'warn' | 'error';

/** One JSON line per event, so hosted log viewers can filter on fields. */
export function log(level: Level, reqId: string, msg: string, extra: Record<string, unknown> = {}) {
  console[level](JSON.stringify({ level, reqId, msg, ...extra, ts: new Date().toISOString() }));
}

const sha256 = (s: string): string => crypto.createHash('sha256').update(s).digest('hex');

function clientIp(req: NextRequest): string {
  return (
    req.headers.get('x-real-ip')?.trim() ||
    (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() ||
    'unknown'
  );
}

/** Salted hash of the client IP: lets us rate-limit without storing raw IPs (GDPR). */
export function ipHash(req: NextRequest): string {
  return sha256(clientIp(req) + (env('IP_SALT') ?? 'dev-salt'));
}

/**
 * Reject cross-site browser POSTs. Requests without an Origin header (curl, server-to-server)
 * are allowed through and still face validation and rate limiting.
 */
export function isSameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true;
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Constant-time string comparison (hashing first equalises lengths). */
export function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}
