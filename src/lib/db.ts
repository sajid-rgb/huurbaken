import { access, appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Pool } from 'pg';
import type { LeadRecord, LeadStatus, LeadSummary, ListLeadsQuery, ListLeadsResult } from './leadsData';
import { DUMMY_LEADS } from './seedData';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'leads.jsonl');

const globalForDb = globalThis as typeof globalThis & {
  __hbPool?: Pool;
  __hbInit?: Promise<void>;
};

function isPostgresConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

function getPool(): Pool {
  if (!globalForDb.__hbPool) {
    const connectionString = process.env.DATABASE_URL?.trim();
    if (!connectionString) {
      throw new Error('DATABASE_URL is not configured');
    }
    globalForDb.__hbPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 120_000,
      keepAlive: true,
      ssl: process.env.PGSSLMODE === 'require' ? { rejectUnauthorized: false } : undefined,
    });
  }
  return globalForDb.__hbPool;
}

async function ensureSchemaAndSeed(pool: Pool): Promise<void> {
  if (!globalForDb.__hbInit) {
    globalForDb.__hbInit = (async () => {
      try {
        await pool.query(`
          CREATE TABLE IF NOT EXISTS public.leads (
            id            uuid PRIMARY KEY,
            created_at    timestamptz NOT NULL DEFAULT now(),
            status        text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'offer', 'closed', 'lost')),
            locale        text NOT NULL CHECK (locale IN ('nl', 'en')),
            property_type text NOT NULL,
            postcode      text NOT NULL,
            house_number  text NOT NULL,
            city          text,
            units         int NOT NULL CHECK (units BETWEEN 1 AND 999),
            occupancy     text NOT NULL,
            est_value     text,
            monthly_rent  text,
            timeline      text,
            message       text,
            first_name    text NOT NULL,
            last_name     text NOT NULL,
            email         text NOT NULL,
            phone         text NOT NULL,
            contact_time  text NOT NULL,
            consent_at    timestamptz NOT NULL,
            utm           jsonb,
            ip_hash       text NOT NULL
          );
          CREATE INDEX IF NOT EXISTS leads_created_at_idx ON public.leads (created_at DESC);
          CREATE INDEX IF NOT EXISTS leads_email_postcode_idx ON public.leads (email, postcode);
        `);

        if (DUMMY_LEADS.length > 0) {
          await pool.query(
            `INSERT INTO public.leads (
              id, created_at, status, locale, property_type, postcode, house_number, city,
              units, occupancy, est_value, monthly_rent, timeline, message,
              first_name, last_name, email, phone, contact_time, consent_at, utm, ip_hash
            )
            SELECT
              id, created_at, status, locale, property_type, postcode, house_number, city,
              units, occupancy, est_value, monthly_rent, timeline, message,
              first_name, last_name, email, phone, contact_time, consent_at, utm, COALESCE(ip_hash, 'seed')
            FROM jsonb_to_recordset($1::jsonb) AS x(
              id uuid,
              created_at timestamptz,
              status text,
              locale text,
              property_type text,
              postcode text,
              house_number text,
              city text,
              units int,
              occupancy text,
              est_value text,
              monthly_rent text,
              timeline text,
              message text,
              first_name text,
              last_name text,
              email text,
              phone text,
              contact_time text,
              consent_at timestamptz,
              utm jsonb,
              ip_hash text
            )
            WHERE NOT EXISTS (SELECT 1 FROM public.leads LIMIT 1)
            ON CONFLICT (id) DO NOTHING`,
            [JSON.stringify(DUMMY_LEADS)],
          );
        }
      } catch (err) {
        globalForDb.__hbInit = undefined;
        throw err;
      }
    })();
  }
  await globalForDb.__hbInit;
}

/** Run a Postgres operation, re-creating/seeding the table if it was dropped at runtime (42P01). */
async function runWithSchema<T>(fn: (pool: Pool) => Promise<T>): Promise<T> {
  const pool = getPool();
  await ensureSchemaAndSeed(pool);
  try {
    return await fn(pool);
  } catch (err) {
    if ((err as { code?: string })?.code === '42P01') {
      globalForDb.__hbInit = undefined;
      await ensureSchemaAndSeed(pool);
      return await fn(pool);
    }
    throw err;
  }
}

async function ensureLocalSeed() {
  await mkdir(DATA_DIR, { recursive: true });
  try {
    await access(DATA_FILE);
  } catch {
    const seed = DUMMY_LEADS.map((l) => JSON.stringify(l)).join('\n') + '\n';
    await writeFile(DATA_FILE, seed, 'utf8');
  }
}

async function readLocalLeads(): Promise<LeadRecord[]> {
  await ensureLocalSeed();
  const raw = await readFile(DATA_FILE, 'utf8');
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => JSON.parse(line) as LeadRecord)
    .map((r) => ({ ...r, status: r.status ?? 'new' }))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export async function checkDbHealth(): Promise<{ ok: boolean; backend: 'postgres' | 'local-fallback'; error?: string }> {
  if (!isPostgresConfigured()) {
    return { ok: true, backend: 'local-fallback' };
  }
  try {
    await runWithSchema(async (pool) => {
      await pool.query('SELECT 1 FROM public.leads LIMIT 1');
    });
    return { ok: true, backend: 'postgres' };
  } catch (err) {
    return { ok: false, backend: 'postgres', error: String(err) };
  }
}

export async function createLead(lead: LeadRecord): Promise<{ source: 'postgres' | 'local-fallback' }> {
  if (!isPostgresConfigured()) {
    await ensureLocalSeed();
    await appendFile(DATA_FILE, `${JSON.stringify(lead)}\n`, 'utf8');
    return { source: 'local-fallback' };
  }

  await runWithSchema(async (pool) => {
    await pool.query(
      `INSERT INTO public.leads (
        id, created_at, status, locale, property_type, postcode, house_number, city,
        units, occupancy, est_value, monthly_rent, timeline, message,
        first_name, last_name, email, phone, contact_time, consent_at, utm, ip_hash
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8,
        $9, $10, $11, $12, $13, $14,
        $15, $16, $17, $18, $19, $20, $21, $22
      )`,
      [
        lead.id,
        lead.created_at,
        lead.status,
        lead.locale,
        lead.property_type,
        lead.postcode,
        lead.house_number,
        lead.city,
        lead.units,
        lead.occupancy,
        lead.est_value,
        lead.monthly_rent,
        lead.timeline,
        lead.message,
        lead.first_name,
        lead.last_name,
        lead.email,
        lead.phone,
        lead.contact_time,
        lead.consent_at,
        lead.utm ? JSON.stringify(lead.utm) : null,
        lead.ip_hash ?? 'unknown',
      ],
    );
  });
  return { source: 'postgres' };
}

function computeSummaryFromLeads(leads: LeadRecord[]): LeadSummary {
  const byStatus: Record<LeadStatus, number> = {
    new: 0,
    contacted: 0,
    offer: 0,
    closed: 0,
    lost: 0,
  };
  let fullCount = 0;
  let partialCount = 0;
  let totalUnits = 0;
  let totalRent = 0;

  for (const lead of leads) {
    byStatus[lead.status] = (byStatus[lead.status] ?? 0) + 1;
    if (lead.occupancy === 'partial') {
      partialCount += 1;
    } else if (lead.occupancy === 'full') {
      fullCount += 1;
    }
    if (lead.status !== 'lost') {
      totalUnits += Number(lead.units) || 0;
      const rentDigits = String(lead.monthly_rent ?? '').replace(/[^\d]/g, '');
      totalRent += Number(rentDigits) || 0;
    }
  }

  return {
    total: leads.length,
    newCount: byStatus.new,
    fullCount,
    partialCount,
    totalUnits,
    totalRent,
    byStatus,
  };
}

export async function listLeads(query: ListLeadsQuery = {}): Promise<ListLeadsResult> {
  const pageSize = Math.min(100, Math.max(1, Math.trunc(query.pageSize ?? 10) || 10));
  const requestedPage = Math.max(1, Math.trunc(query.page ?? 1) || 1);
  const status = query.status && query.status !== 'all' ? query.status : undefined;
  const occupancy = query.occupancy && query.occupancy !== 'all' ? query.occupancy : undefined;
  const search = query.q?.trim() || '';

  if (!isPostgresConfigured()) {
    const allLeads = await readLocalLeads();
    const summary = computeSummaryFromLeads(allLeads);
    const qLower = search.toLowerCase();
    const filtered = allLeads.filter((l) => {
      if (status && l.status !== status) return false;
      if (occupancy && l.occupancy !== occupancy) return false;
      if (!qLower) return true;
      const ref = `hb-${l.id.slice(0, 8)}`.toLowerCase();
      const hay = `${ref} ${l.first_name} ${l.last_name} ${l.email} ${l.city ?? ''} ${l.postcode} ${l.message ?? ''}`.toLowerCase();
      return hay.includes(qLower);
    });
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(requestedPage, totalPages);
    const start = (page - 1) * pageSize;
    return {
      leads: filtered.slice(start, start + pageSize),
      total,
      page,
      pageSize,
      totalPages,
      summary,
      source: 'local-fallback',
    };
  }

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (status) {
    params.push(status);
    conditions.push(`status = $${params.length}`);
  }
  if (occupancy) {
    params.push(occupancy);
    conditions.push(`occupancy = $${params.length}`);
  }
  if (search) {
    const escaped = search.replace(/[\\%_]/g, (ch) => `\\${ch}`);
    params.push(`%${escaped}%`);
    const p = `$${params.length}`;
    conditions.push(
      `(
        ('hb-' || LEFT(id::text, 8)) ILIKE ${p} ESCAPE '\\'
        OR first_name ILIKE ${p} ESCAPE '\\'
        OR last_name ILIKE ${p} ESCAPE '\\'
        OR (first_name || ' ' || last_name) ILIKE ${p} ESCAPE '\\'
        OR email ILIKE ${p} ESCAPE '\\'
        OR COALESCE(city, '') ILIKE ${p} ESCAPE '\\'
        OR postcode ILIKE ${p} ESCAPE '\\'
        OR COALESCE(message, '') ILIKE ${p} ESCAPE '\\'
      )`,
    );
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(pageSize);
  const limitParam = `$${params.length}`;
  params.push(requestedPage);
  const pageParam = `$${params.length}`;

  interface QueryAggregateRow {
    summary: {
      total: number;
      new_count: number;
      full_count: number;
      partial_count: number;
      total_units: number;
      total_rent: number;
      contacted_count: number;
      offer_count: number;
      closed_count: number;
      lost_count: number;
    };
    filtered_total: number;
    total_pages: number;
    current_page: number;
    rows: LeadRecord[];
  }

  const result = await runWithSchema(async (pool) => {
    const res = await pool.query<QueryAggregateRow>(
      `WITH summary_agg AS (
        SELECT
          COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status = 'new')::int AS new_count,
          COUNT(*) FILTER (WHERE occupancy = 'full')::int AS full_count,
          COUNT(*) FILTER (WHERE occupancy = 'partial')::int AS partial_count,
          COALESCE(SUM(units) FILTER (WHERE status <> 'lost'), 0)::int AS total_units,
          COALESCE(SUM(NULLIF(regexp_replace(COALESCE(monthly_rent, ''), '[^0-9]', '', 'g'), '')::bigint) FILTER (WHERE status <> 'lost'), 0)::bigint AS total_rent,
          COUNT(*) FILTER (WHERE status = 'contacted')::int AS contacted_count,
          COUNT(*) FILTER (WHERE status = 'offer')::int AS offer_count,
          COUNT(*) FILTER (WHERE status = 'closed')::int AS closed_count,
          COUNT(*) FILTER (WHERE status = 'lost')::int AS lost_count
        FROM public.leads
      ),
      filtered AS (
        SELECT
          id, created_at, status, locale, property_type, postcode, house_number, city,
          units, occupancy, est_value, monthly_rent, timeline, message,
          first_name, last_name, email, phone, contact_time, consent_at, utm
        FROM public.leads
        ${whereSql}
      ),
      paging AS (
        SELECT
          COUNT(*)::int AS filtered_total,
          GREATEST(1, CEIL(COUNT(*)::numeric / ${limitParam})::int) AS total_pages,
          LEAST(${pageParam}::int, GREATEST(1, CEIL(COUNT(*)::numeric / ${limitParam})::int)) AS current_page
        FROM filtered
      ),
      paged AS (
        SELECT f.*
        FROM filtered f
        ORDER BY f.created_at DESC
        LIMIT ${limitParam}
        OFFSET ((SELECT current_page FROM paging) - 1) * ${limitParam}
      )
      SELECT
        (SELECT row_to_json(summary_agg) FROM summary_agg) AS summary,
        (SELECT filtered_total FROM paging) AS filtered_total,
        (SELECT total_pages FROM paging) AS total_pages,
        (SELECT current_page FROM paging) AS current_page,
        COALESCE((SELECT json_agg(paged ORDER BY paged.created_at DESC) FROM paged), '[]'::json) AS rows`,
      params,
    );
    return res.rows[0];
  });

  const s = result.summary;
  return {
    leads: result.rows ?? [],
    total: Number(result.filtered_total ?? 0),
    page: Number(result.current_page ?? 1),
    pageSize,
    totalPages: Number(result.total_pages ?? 1),
    summary: {
      total: Number(s?.total ?? 0),
      newCount: Number(s?.new_count ?? 0),
      fullCount: Number(s?.full_count ?? 0),
      partialCount: Number(s?.partial_count ?? 0),
      totalUnits: Number(s?.total_units ?? 0),
      totalRent: Number(s?.total_rent ?? 0),
      byStatus: {
        new: Number(s?.new_count ?? 0),
        contacted: Number(s?.contacted_count ?? 0),
        offer: Number(s?.offer_count ?? 0),
        closed: Number(s?.closed_count ?? 0),
        lost: Number(s?.lost_count ?? 0),
      },
    },
    source: 'postgres',
  };
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<LeadRecord | null> {
  if (!isPostgresConfigured()) {
    const leads = await readLocalLeads();
    let updated: LeadRecord | null = null;
    const next = leads.map((lead) => {
      if (lead.id === id) {
        updated = { ...lead, status };
        return updated;
      }
      return lead;
    });
    if (!updated) return null;
    await writeFile(DATA_FILE, next.map((l) => JSON.stringify(l)).join('\n') + '\n', 'utf8');
    return updated;
  }

  return runWithSchema(async (pool) => {
    const { rows } = await pool.query<LeadRecord>(
      `UPDATE public.leads
       SET status = $1
       WHERE id = $2
       RETURNING id, created_at, status, locale, property_type, postcode, house_number, city,
                 units, occupancy, est_value, monthly_rent, timeline, message,
                 first_name, last_name, email, phone, contact_time, consent_at, utm`,
      [status, id],
    );
    return rows[0] ?? null;
  });
}

/** Permanently remove a lead. Returns false when no lead has that id. */
export async function deleteLead(id: string): Promise<boolean> {
  if (!isPostgresConfigured()) {
    const leads = await readLocalLeads();
    const next = leads.filter((lead) => lead.id !== id);
    if (next.length === leads.length) return false;
    await writeFile(DATA_FILE, next.map((l) => JSON.stringify(l)).join('\n') + (next.length ? '\n' : ''), 'utf8');
    return true;
  }

  return runWithSchema(async (pool) => {
    const { rowCount } = await pool.query('DELETE FROM public.leads WHERE id = $1', [id]);
    return (rowCount ?? 0) > 0;
  });
}
