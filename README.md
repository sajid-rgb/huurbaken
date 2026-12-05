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
- `/admin` — Acquisitions Portal, protected by `ADMIN_PASSCODE`. Locally it defaults to `123456`; in production the portal stays disabled until the variable is set. Failed logins are limited to 10 per 15 minutes per IP.
- `/sitemap.xml` & `/robots.txt` — Generated from `NEXT_PUBLIC_SITE_URL`, with `hreflang` alternates for every page
- `GET /api/health` — Database & service health check
- `POST /api/lead` — Validates, rate-limits, and inserts leads into PostgreSQL
- `GET /api/leads` & `PATCH /api/leads` — Authenticated admin lead list & pipeline status updates

## SEO & security notes

- Every page has a canonical URL, `nl`/`en`/`x-default` hreflang alternates, Open Graph/Twitter tags and `<html lang>` matching its locale. Organization and FAQPage structured data are included.
- All public pages are pre-rendered at build time. Unknown URLs return a real `404`, and alias slugs `308`-redirect to the canonical URL.
- Security headers (CSP, HSTS, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`) are set in `next.config.ts`.
- The lead API rejects cross-origin browser posts, non-JSON bodies over 10 KB and more than 5 submissions per IP per hour, and has a honeypot field. IPs are stored only as salted hashes.
- API errors never return internal details; they are logged as structured JSON with a request ID.
