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

## Typography

All fonts are self-hosted via `@fontsource` in `src/app/layout.tsx` and mapped in `src/app/globals.css`:

- **Display / Editorial Serif:** `Newsreader` (`400`, normal & italic; fallback `Georgia, serif`) — headings, editorial statements, and hero titles.
- **Body / UI Sans:** `DM Sans` (`400`, `500`, `600`; fallback `system-ui, sans-serif`) — body copy, navigation, forms, and admin tables.
- **Brand / Geometric Sans:** `Manrope` (`400`, `500`, `600`, `700`; fallback `system-ui, sans-serif`) — `HUURBAKEN` wordmark, eyebrow labels, and reference tags.
