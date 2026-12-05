import crypto from 'node:crypto';
import { checkDbHealth } from '@/lib/db';
import { json, log } from '@/lib/server/http';

/** Public liveness probe. Error details go to the logs, never to the response. */
export async function GET() {
  const db = await checkDbHealth();
  if (!db.ok) log('error', crypto.randomUUID(), 'health check failed', { backend: db.backend, err: db.error });
  return json(db.ok ? 200 : 503, { ok: db.ok, service: 'huurbaken-nextjs', backend: db.backend });
}
