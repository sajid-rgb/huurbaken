import 'server-only';
import type { NextRequest } from 'next/server';
import { env, ipHash, isProduction, safeEqual } from './http';
import { hit, isLimited } from './rateLimit';

const DEV_PASSCODE = '123456';
const FAILED_LOGIN_LIMIT = { bucket: 'admin-auth', max: 10, windowSeconds: 15 * 60 };

type AdminAuthResult = 'ok' | 'unauthorized' | 'locked' | 'disabled';

/**
 * The portal is disabled in production unless ADMIN_PASSCODE is set; the well-known
 * dev passcode only works locally. Failed attempts are rate-limited per IP so a short
 * numeric passcode cannot be brute-forced.
 */
export async function checkAdmin(req: NextRequest): Promise<AdminAuthResult> {
  const expected = env('ADMIN_PASSCODE') ?? (isProduction ? undefined : DEV_PASSCODE);
  if (!expected) return 'disabled';

  // While locked out, refuse even the correct passcode; otherwise an attacker could keep
  // guessing and just watch for the one response that isn't 429.
  const key = ipHash(req);
  if (await isLimited(key, FAILED_LOGIN_LIMIT)) return 'locked';

  const auth = req.headers.get('authorization') ?? '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (token && safeEqual(token, expected)) return 'ok';

  return (await hit(key, FAILED_LOGIN_LIMIT)) ? 'locked' : 'unauthorized';
}

export const ADMIN_AUTH_STATUS: Record<Exclude<AdminAuthResult, 'ok'>, number> = {
  unauthorized: 401,
  locked: 429,
  disabled: 503,
};
