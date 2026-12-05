import 'server-only';
import { env } from './http';

interface Limit {
  /** Namespace, e.g. "lead" or "admin-auth". */
  bucket: string;
  max: number;
  windowSeconds: number;
}

const memHits = new Map<string, number[]>();

/** Read-only check: is this key already over its limit? Does not record a hit. */
export async function isLimited(key: string, { bucket, max, windowSeconds }: Limit): Promise<boolean> {
  const redisKey = `rl:${bucket}:${key}`;
  const url = env('UPSTASH_REDIS_REST_URL');
  const token = env('UPSTASH_REDIS_REST_TOKEN');

  if (url && token) {
    try {
      const res = await fetch(`${url}/get/${encodeURIComponent(redisKey)}`, {
        headers: { authorization: `Bearer ${token}` },
      });
      if (!res.ok) return false;
      const { result } = (await res.json()) as { result?: string | null };
      return Number(result ?? 0) > max;
    } catch {
      return false;
    }
  }

  const now = Date.now();
  const hits = (memHits.get(redisKey) ?? []).filter((t) => now - t < windowSeconds * 1000);
  return hits.length > max;
}

/**
 * Fixed-window counter. Uses Upstash Redis when configured (shared across serverless
 * instances); otherwise an in-memory map, which is fine locally but per-instance in production.
 * Fails open if Redis is unreachable, so an outage never blocks real leads.
 */
export async function hit(key: string, { bucket, max, windowSeconds }: Limit): Promise<boolean> {
  const redisKey = `rl:${bucket}:${key}`;
  const url = env('UPSTASH_REDIS_REST_URL');
  const token = env('UPSTASH_REDIS_REST_TOKEN');

  if (url && token) {
    try {
      const res = await fetch(`${url}/pipeline`, {
        method: 'POST',
        headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
        body: JSON.stringify([
          ['INCR', redisKey],
          ['EXPIRE', redisKey, String(windowSeconds), 'NX'],
        ]),
      });
      if (!res.ok) return false;
      const [first] = (await res.json()) as { result?: number }[];
      return Number(first?.result) > max;
    } catch {
      return false;
    }
  }

  const now = Date.now();
  const hits = (memHits.get(redisKey) ?? []).filter((t) => now - t < windowSeconds * 1000);
  hits.push(now);
  memHits.set(redisKey, hits);
  return hits.length > max;
}
