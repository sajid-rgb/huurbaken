import { NextResponse } from 'next/server';
import { checkDbHealth } from '@/lib/db';

export async function GET() {
  const db = await checkDbHealth();
  return NextResponse.json(
    { ok: db.ok, service: 'huurbaken-nextjs', backend: db.backend, error: db.error },
    { status: db.ok ? 200 : 503, headers: { 'cache-control': 'no-store' } },
  );
}
