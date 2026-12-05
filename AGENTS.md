# Rules

## Don't break existing features
- Change only what the task asks for. Do not remove, rename or change the behavior of anything else.
- Before changing shared code (`src/components/ui.ts`, `Layout.tsx`, `Sections.tsx`, `leadSchema.ts`, `db.ts`, `i18n`), find every place that uses it and make sure each still works.
- After a change, check in a browser that the features it touches still work, at phone (375px) and desktop widths, in both NL and EN:
  - Value-check form: all 5 steps, validation messages, Back/Next, the NL/EN switch keeping answers, submit and the success screen.
  - Public pages: navigation, mobile menu, language switch, FAQ open/close, no clipped content.
  - Admin (`/admin`): login, search, filters, pagination, status change, delete with confirmation.
  - APIs: `POST /api/lead`, `GET/PATCH/DELETE /api/leads`, `GET /api/health`.
- If a change has to alter existing behavior, say so explicitly in the summary; never do it silently.
- Report what was checked and what was not. Don't claim a feature works without having tested it.

## Checks
- Run `npm run typecheck` after every change. There is no ESLint config and no test suite.
- `.next/` can hold pre-rendered pages from an earlier `npm run build`, and `next dev` will serve them. If a change does not show up, run `rm -rf .next && npm run dev`.

## Data and database
- `.env.local` points at a real database. Never delete, update or insert real leads to test something; use invalid or non-existent ids, or run without `DATABASE_URL` (local fallback in `.data/leads.jsonl`).
- SQL uses the plain `pg` driver. Always pass values as `$1, $2…` parameters, never by building strings.
- Every database function in `src/lib/db.ts` must also work in the local fallback (no `DATABASE_URL`).
- The table is defined in both `db/schema.sql` and `ensureSchemaAndSeed` in `src/lib/db.ts`. Change both together.

## Lead form
- `src/lib/leadSchema.ts` is the single source of validation for the form and `POST /api/lead`. Do not add form-only checks in components.
- Zod 3 runs `superRefine` on the whole form only once every field is valid. Cross-field rules (e.g. `houseUnitsError`) must also be called from `handleNext` in `JourneyModal.tsx`.
- Parse euro amounts with `parseEuroAmount` (`src/lib/money.ts`). Never strip non-digits: that turns `1.850,50` into 185050.
- Error messages are keys (`'required'`, `'amount'`…) translated in `journey.errors`.

## Languages
- All visible text lives in `src/i18n/nl.ts` and `src/i18n/en.ts`. Add or remove every key in both files.
- Write English amounts as `€10,000` and Dutch as `€ 10.000`.
- Link to pages with `pathFor(lang, page)`; slugs differ per language.

## Styling and responsive
- Tailwind v4 with custom breakpoints in `src/app/globals.css`: `tablet` ≤900px, `narrow` ≤768px, `phone` ≤600px, `xs` ≤520px. Use these, not `sm`/`md`/`lg`.
- Shared class strings go in `src/components/ui.ts` (site) or `src/components/admin/styles.ts` (admin). No inline `style` props.
- The page wrapper has `overflow-x-clip`, so content that is too wide gets cut off without a scrollbar. Check layouts from 350px to 1024px for clipped content, not just for horizontal scrolling.
- Do not put a `<button>` or link inside another `<button>`.

## Admin and API
- Admin API routes check `isSameOrigin` and `checkAdmin`, and validate ids with `UUID_RE` before touching the database.
- Destructive admin actions (delete) need an explicit confirmation step in the UI.
- API errors return a short error code, never internal details; log with `log()` from `src/lib/server/http.ts`.
