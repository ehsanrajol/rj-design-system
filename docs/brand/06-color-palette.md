# 06 Color Palette

RJ. Brand Standard, area 6 of 15. Overview: [README](README.md).

## Purpose

The palette is calm. One blue is the accent. Type size, white space and hairlines carry the design, not colour.

## Rules

- Accent: `#192bc2`. It fills surfaces through `--accent`. Blue type and borders use `--accent-ink` (`#8c99ff` on dark, `#192bc2` on light). Type on the accent is `#ffffff` (`--accent-contrast`).
- Two themes. Dark is the default. `data-theme="light"` switches to light, `data-theme="system"` follows the device.
- Dark: `bg` `#0a0d16`, `surface` `#111522`, `surface-2` `#181d2d`, `surface-3` `#212739`, `text` `#f5f7ff`, `text-secondary` `rgba(245, 247, 255, 0.74)`, `text-tertiary` `rgba(245, 247, 255, 0.56)`, `border` `rgba(255, 255, 255, 0.1)`, `border-strong` `rgba(255, 255, 255, 0.18)`, `accent-soft` `rgba(25, 43, 194, 0.3)`.
- Light: `bg` `#f7f7f5`, `surface` `#ffffff`, `surface-2` `#efefed`, `surface-3` `#e4e5e2`, `text` `#17191c`, `text-secondary` `rgba(23, 25, 28, 0.78)`, `text-tertiary` `#646970`, `border` `#dedfdd`, `border-strong` `#c9cbc8`, `accent-soft` `#eef0fc`.
- Status colours. Dark: `success` `#4fd1a5`, `danger` `#f2706f`, `warning` `#f0b453`. Light: `success` `#137a3d`, `danger` `#b42318`, `warning` `#a35a00`.
- Chart colours `chart-1` to `chart-6`. Dark: `#384ae5`, `#c4851c`, `#1f9e78`, `#a46ee8`, `#e0595b`, `#2899c8`. Light: `#192bc2`, `#c7861a`, `#0f9b73`, `#9152dc`, `#d9534f`, `#1a8cc4`.
- Blue is an accent, not a ground for content. It marks active states, contact, focus and small numbers. Exceptions: app icons and the primary action in apps.
- No gradients. Shadows only on dialogs. No radii (`--radius: 0`).
- Brand book names on the website: ground `canvas`, surfaces `paper`, text `ink`, secondary text `muted`, lines `line`; the grounds `dark` and `night` with their own on-colours. Content values: `ink` `#17191C`, `muted` `#646970`, `canvas` `#F7F7F5`, `paper` `#FFFFFF`, `line` `#D5D6D4`, `dim` `#A3A6AA`.
- Finding: `line` is `#D5D6D4` in content-studio and `border` is `#dedfdd` in the light theme of this package. The mapping of the brand book names to the package tokens is `open`.
- No new hue is added. A new colour needs the decision of the owner: `open`. This area uses only tokens that exist in `tokens.json`.

### Roles and text colours

Rule: a text colour is allowed on a ground only if the pair is in the contrast table below. A pair that is not listed is `open` and not used.

| Token | Role | Allowed text colours |
| --- | --- | --- |
| `bg` | Page ground | `text`, `text-secondary`, `text-tertiary`, `accent-ink`, `success`, `danger`, `warning` |
| `surface` | Cards, panels | `text` |
| `surface-2` | Raised area | `open` |
| `surface-3` | Raised area, inputs | `open` (`text-tertiary` fails here in the light theme) |
| `accent` | Fill of the primary action, active state | `accent-contrast` |

### Grounds

Rule: four grounds. Text on each ground follows the table above.

| Ground | Tokens | Text | Fallback |
| --- | --- | --- | --- |
| `light` | `data-theme="light"`, ground `bg` | `text`, `text-secondary` | Without `data-theme` the dark theme applies. |
| `dark` | default, ground `bg` | `text`, `text-secondary` | Is the fallback of all other grounds. |
| `night` | `open`: the values are not in this package | `open` | Use `dark`. |
| `accent` | `accent` | `accent-contrast` | Where blue is not allowed, use `surface` with `accent-ink` type. |

### Contrast table

Generated from `tokens.json` by `test/brand-type-colour.test.mjs`; the test fails when this table is outdated. Colours with alpha are mixed over their ground first. Ratios in WCAG 2.x, two decimals.

| Pair | Threshold | Dark | Light |
| --- | --- | --- | --- |
| `text` on `bg` | Text 4.5:1 | 18.14 | 16.42 |
| `text` on `surface` | Text 4.5:1 | 17.01 | 17.61 |
| `text-secondary` on `bg` | Text 4.5:1 | 10.02 | 8.30 |
| `text-tertiary` on `bg` | Text 4.5:1 | 6.09 | 5.16 |
| `accent-ink` on `bg` | Text 4.5:1 | 7.50 | 9.04 |
| `accent-contrast` on `accent` | Text 4.5:1 | 9.70 | 9.70 |
| `success` on `bg` | Text 4.5:1 | 10.16 | 5.05 |
| `danger` on `bg` | Text 4.5:1 | 6.77 | 6.13 |
| `warning` on `bg` | Text 4.5:1 | 10.50 | 4.87 |
| `text-tertiary` on `bg` | Large text 3:1 | 6.09 | 5.16 |
| `accent-ink` on `bg` | Control 3:1 | 7.50 | 9.04 |

## Assets

- `tokens.json` (`color.dark`, `color.light`) and the generated `tokens.css` in this package.
- `media` in content-studio `studio/brands/rj.js`.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Light, dark, accent (white type) and photo (white type over a scrim). The ground `night` is named in the brand book; its values are not in this package: `open`. Contrast evidence: see the contrast table; pairs not in it are `open`. |
| Topic | No colour per topic. Data series use `chart-1` to `chart-6`. Topic colours: `open`. |
| Audience | `open`: no rule per audience. |
| Format and size | Screen: CSS variables and JSON. Print values (CMYK, spot colour): `open`. |
| Language and direction | `open`: no rule per language. |

## Do and don't

Do:

- Use tokens, never a literal colour.
- Use the accent sparingly.

Don't:

- No gradient, no radius.
- No blue as a ground for content.

## Fallback

Without `data-theme` the dark theme applies. The ground `night` falls back to `dark` until its values are set. The table of the grounds under Rules names the fallback per ground.

## Status

`proposed`

The palette is in use. It is written down here from the sources and waits for the owner's approval as part of this standard. Open: contrast evidence for pairs outside the table, a new hue, the ground `night`, print values, the name mapping.

## Sources

- rj-design-system `tokens.json`, `tokens.css`, `README.md` (rules for accent, radii, gradients, shadows).
- brand book 01.12.2026: sections "Haltung", "Farbe".
- content-studio `studio/brands/rj.js` (`media`), `studio/public/content-system.js` (`SCRIM`).
