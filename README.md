# Huurbaken — Next.js + PostgreSQL

Complete Next.js (App Router) full-stack application for **Huurbaken GmbH**, featuring bilingual (`NL`/`EN`) SSR pages, the 5-step Valuation Journey modal, the Acquisitions Portal (`/admin`), and Next.js API Route Handlers backed by PostgreSQL (`pg`).

## 1. Start PostgreSQL (optional Docker or existing Postgres)

```bash
docker compose up -d
cp .env.example .env.local
```

> `src/lib/db.ts` automatically creates `public.leads` (matching `db/schema.sql`) and seeds 6 realistic demo leads on first run. If `DATABASE_URL` is omitted during local UI testing, it falls back cleanly to `.data/leads.jsonl`.

## 2. Run the app

```bash
npm install
npm run dev       # http://localhost:3000
```

## 3. Build & Production

```bash
npm run typecheck
npm run build
npm run start     # http://localhost:3000
```

## Key Routes & APIs

- `/nl` & `/en` — Bilingual homepage & translated subpages (`/nl/hoe-het-werkt`, `/nl/wat-wij-kopen`, `/nl/over-ons`, `/nl/vragen`, `/nl/privacy`, `/nl/impressum`, plus English equivalents)
- `/admin` — Acquisitions Portal (protected by `ADMIN_PASSCODE` env var, default: `123456`)
- `GET /api/health` — Database & service health check
- `POST /api/lead` — Validates, rate-limits, and inserts leads into PostgreSQL
- `GET /api/leads` & `PATCH /api/leads` — Authenticated admin lead list & pipeline status updates
