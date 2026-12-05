# Huurbaken Brand Identity

Brand assets, color palette, and typography tokens for **Huurbaken** (direct buyer of fully and partly rented residential property in the Netherlands and Germany).

## Logo Files

| File | Usage |
| --- | --- |
| `logo-mark.svg` | Standalone architectural `H`-roof beacon mark (`#17382f` badge, `#dbe65d` stroke) |
| `logo-light.svg` | Horizontal lockup for light backgrounds (`#faf9f5`, `#f0ede5`, `#ffffff`) |
| `logo-dark.svg` | Inverted horizontal lockup for dark backgrounds (`#17382f`, `#142b25`) |
| `favicon.svg` | Vector favicon (also served at `/public/favicon.svg` alongside `/public/favicon.png`) |

## Color Palette

| Token | Hex | Role |
| --- | --- | --- |
| `--forest` | `#17382f` | Primary brand surface, dark sections, primary buttons, logo badge |
| `--green` | `#245144` | Secondary green accent, hover states, status highlights |
| `--mint` | `#bad1c0` | Soft muted accent on dark surfaces |
| `--lime` | `#dbe65d` | High-contrast beacon accent, logo mark stroke, dark-surface CTAs |
| `--paper` | `#faf9f5` | Primary page background |
| `--sand` | `#f0ede5` | Secondary warm surface, cards, table striping |
| `--orange` | `#d9683d` | Focus rings (`:focus-visible`) and active accent indicators |
| `--ink` | `#142b25` | Primary body copy and headings |
| `--muted` | `#50635d` | Secondary captions, metadata, and helper text |
| `--error` | `#b3261e` | Form validation and error alerts |
| `--sage` | `#e1e6d8` | Extended soft sage tint (`@theme` in `globals.css`) |
| `--mist` | `#eef2e9` | Extended mist tint, estimate box, and active row highlight |

### Additional UI & Status Colors

- **Card tones (`TONE_BG`):** `#bdcdbb` (`tone-one`), `#dec8aa` (`tone-two`), `#b9c9ce` (`tone-three`)
- **Admin status badges:** `#dbe6ef` / `#173549` (`contacted`), `#f5dfd3` / `#823115` (`offer`), `#e3e5e2` / `#5c6662` (`lost`)
- **Alerts & warm accents:** `#fdf3f2`, `#7a1a14`, `#ffe1d5`
- **Neutrals & dark surfaces:** `#ffffff`, `#0c241e`
- **Light-surface borders & muted text:** `#3e4e49`, `#5c6d67`, `#6b7974`, `#718079`, `#758982`, `#8ea59d`, `#9fa9a5`, `#9faca7`, `#9ba8a3`, `#aeb8b3`, `#ccd1cd`, `#d0d5d1`, `#d7dad7`, `#e1e2dc`
- **Dark-surface muted text:** `#557169`, `#93a69f`, `#93a8a0`, `#94a9a2`, `#9bb0a8`, `#9db2aa`, `#aec0ba`, `#b4c3be`, `#b4c5bf`, `#c1cfca`, `#dce5e1`
- **Overlays:** `rgba(20, 43, 37, 0.12)`, `rgba(20, 43, 37, 0.18)`, `rgba(8, 26, 21, 0.52)`

## Typography

All fonts are self-hosted via `@fontsource` in `src/app/styles.ts` and mapped in `src/app/globals.css`:

- **Display / Editorial Serif:** `Newsreader` (`400`, normal & italic; fallback `Georgia, serif`) — headings, editorial statements, and hero titles.
- **Body / UI Sans:** `DM Sans` (`400`, `500`, `600`; fallback `system-ui, sans-serif`) — body copy, navigation, forms, and admin tables.
- **Brand / Geometric Sans:** `Manrope` (`400`, `500`, `600`, `700`; fallback `system-ui, sans-serif`) — `HUURBAKEN` wordmark, eyebrow labels, and reference tags.
