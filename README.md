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

## Brand assets

The four brand SVGs live in `brand/` (details in `brand/README.md`).

| File | Preview | Use |
| --- | --- | --- |
| `brand/logo-mark.svg` | <img src="brand/logo-mark.svg" alt="Huurbaken logo mark" width="56"> | Standalone mark (forest badge, lime H-roof) |
| `brand/logo-light.svg` | <img src="brand/logo-light.svg" alt="Huurbaken logo for light backgrounds" width="245"> | Horizontal logo for light backgrounds |
| `brand/logo-dark.svg` | <img src="brand/logo-dark.svg" alt="Huurbaken logo for dark backgrounds" width="245"> | Horizontal logo for dark backgrounds (its text is off-white, so it is hard to see on a light page) |
| `brand/favicon.svg` | <img src="brand/favicon.svg" alt="Huurbaken favicon" width="32"> | Browser tab icon (also served from `public/favicon.svg`) |

## Fonts & colors

Fonts used are Newsreader (weight 400 normal and italic, with Georgia and serif as fallbacks) for headings, DM Sans (weights 400, 500 and 600, with system-ui and sans-serif as fallbacks) for body text, and Manrope (weights 400, 500, 600 and 700, with system-ui and sans-serif as fallbacks) for the logo wordmark. All fonts are self-hosted.

The main brand colors are #17382f (forest), #245144 (green), #bad1c0 (mint), #dbe65d (lime), #f0ede5 (sand), #faf9f5 (paper), #d9683d (orange), #142b25 (ink), #50635d (muted), #b3261e (error), #e1e6d8 (sage) and #eef2e9 (mist).

Additional UI colors used across components are #ffffff, #0c241e, #bdcdbb, #dec8aa, #b9c9ce, #dbe6ef, #173549, #f5dfd3, #823115, #e3e5e2, #5c6662, #fdf3f2, #7a1a14, #ffe1d5, #3e4e49, #5c6d67, #6b7974, #718079, #758982, #8ea59d, #9fa9a5, #9faca7, #9ba8a3, #aeb8b3, #ccd1cd, #d0d5d1, #d7dad7, #e1e2dc, #557169, #93a69f, #93a8a0, #94a9a2, #9bb0a8, #9db2aa, #aec0ba, #b4c3be, #b4c5bf, #c1cfca and #dce5e1.

Transparent colors used are rgba(20, 43, 37, 0.12), rgba(20, 43, 37, 0.18) and rgba(8, 26, 21, 0.52).

In total the app uses 3 font families, 51 color codes and 3 transparent colors. The brand colors and font stacks are defined in `src/app/globals.css`; the fonts are loaded in `src/app/styles.ts`.
