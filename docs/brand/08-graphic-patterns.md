# 08 Graphic Patterns

RJ. Brand Standard, area 8 of 15. Overview: [README](README.md).

## Purpose

A graphic pattern is a repeatable brand element for grounds and surfaces. It gives a plain surface a quiet structure without adding a new shape or a new colour.

## Rules

- One pattern, built from an existing brand element only: `period`, the brand period repeated on a square grid. Decided by the owner on 5 December 2026: of three proposals (`period`, a pattern of the app icon letters and a pattern of lines and squares) only `period` is taken. The other two are not part of this package.
- A surface without a pattern is always allowed. The plain ground is a full choice, not only a fallback (decided by the owner on 5 December 2026).
- Each surface carries exactly one stressed period, in the blue of the brand (decided by the owner on 5 December 2026). It never sits in the outer ring of cells when the surface has room. With seed 0 the pattern has no stressed period.
- No radii. The only round shape is the brand period. No gradient, no shadow, no photo, no type inside a pattern.
- A pattern is generated, never drawn by hand: `patternSvg(name, { ground, density, crop, seed, clear })` in `src/patterns.js`. The same input gives the same SVG. Invalid input is rejected with a `TypeError` that names the option.
- Grounds: `light`, `dark` and `accent`. The ground `night` is for the LinkedIn cover only (area 6) and carries no pattern; where a dark ground with a pattern is needed, `dark` takes its place (owner, 06.12.2026).
- Colours: tokens of this package only. The periods use `border-strong`, the stressed period uses `accent` on light, `accent-ink` on dark and `accent-contrast` on the accent. On the accent the periods use the white `border-strong` of the dark theme.
- Contrast limits: every period of the pattern stays below 3 : 1 against its ground, so that it is never read as text or as a control. The stressed period reaches at least 3 : 1. A test checks both and fails when the table below is outdated.

| Ground | Period | Stressed period |
| --- | --- | --- |
| `light` | 1.52 | 9.04 |
| `dark` | 1.68 | 7.50 |
| `accent` | 1.52 | 9.70 |

- Density: the edge of one cell is 120 (`low`), 80 (`medium`) or 48 (`high`) units of the crop. Low for large formats, high for small ones. In print by size: small formats `high` (48), mid formats `medium` (80), large formats `low` (120) (owner, 06.12.2026). The radius of the period is 0.065 of the cell, from the period of the app icon (0.13 of the type size as diameter). The stressed period is exactly twice the diameter of a grey period and sits exactly on a grid point (owner, 06.12.2026; `src/patterns.js`, checked by `test/brand-patterns.test.mjs`).
- Crop: `4:5` (1080 × 1350), `1:1` (1080 × 1080), `9:16` (1080 × 1920), `cover` (2000 × 667), or any width and height from 48 to 8000. The grid is centred, so opposite edges cut it the same way.
- Type and the lockup never stand on a pattern. They stand in a clear zone of plain ground (`clear`, up to four zones). A clear zone grows outwards to whole cells, so the pattern never ends in a cut period. The clearspace of the lockup (area 3) lies inside the clear zone.
- Where a pattern may appear: cover and banner, a slide or a carousel page without running text (hook and closing statement), and print surfaces without text such as the back of a card. Areas 9 to 15 name the pieces.
- Where a pattern does not appear: behind running text, on a photo, under an app icon, in the content of the website and in the interface of the apps.
- One layer of the pattern per surface. Two layers or two densities are never combined.
- What exists besides the pattern: hero and contact on the website sit on the ground `night` with a WebGL gradient from the accent. It is described in the brand book only and is not a token. It stays as it is and is not a pattern of this area.
- Finding: the README of this package says no gradients. The website hero uses one. Recorded as is.
- What exists: motion videos use two accents, a bar and the brand period.
- Finding: in the lockup the period always has the colour of the type (content-studio `visuals.md`). The stressed period of the pattern is blue on the light ground. The owner decided on 5 December 2026 that the pattern keeps the blue stressed period; the rule for the lockup stays as it is.

## Assets

- `src/patterns.js`, exported as `@ehsanrajol/rj-design-system/patterns.js`: `patternSvg`, `patternOptions`, `PATTERN_NAMES`, `PATTERN_GROUNDS`, `PATTERN_DENSITIES`, `PATTERN_CROPS`, `PATTERN_LIMITS`. No imports; runs in the browser and in Node.
- Example page: `examples/brand/imagery-and-patterns.html`, section "Graphic Patterns": the pattern on every ground, the three densities, the four crops, use and misuse.
- This package ships no rendered pattern file. A piece renders its own crop.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | `light`, `dark` and `accent`, with the colours and contrast values under Rules. No pattern on `night` (cover only); use `dark`. No pattern on a photo. |
| Topic | One pattern `period` for every topic and product (owner, 06.12.2026). The stressed period does not move per topic. The seed gives each piece its own picture. |
| Audience | One pattern for every audience. |
| Format and size | Crops `4:5`, `1:1`, `9:16`, `cover` or a free size from 48 to 8000. Density `low`, `medium`, `high`. Print: small formats `high`, mid formats `medium`, large formats `low`. |
| Language and direction | The pattern has no reading direction and is never mirrored. |

## Do and don't

Do:

- Generate the pattern with `patternSvg`. Keep name, ground, density, crop and seed with the piece, so it can be rendered again.
- Give type and the lockup a clear zone.
- Leave a surface plain when the pattern adds nothing.
- Choose the density by the size of the piece.

Don't:

- No pattern behind running text.
- No pattern on a photo, on the website content or in an app.
- No second layer of the pattern and no second stressed period on one surface.
- No recolouring, no rotation, no radius, no gradient.
- Rendered examples: `examples/brand/imagery-and-patterns.html`, section "Not like this".

## Fallback

The plain ground. When the pattern is in doubt, when the ground is not one of the three, or when text has to run across the surface, the surface stays plain.

## Status

`approved`

Approved by the owner on 06.12.2026 in the decision sheet (artifact "RJ. Brand Entscheidungen"). One pattern `period` for every topic; the stressed period is twice the diameter of a grey period and sits on a grid point; print density by size (small `high`, mid `medium`, large `low`); no pattern on `night`. Earlier decisions of 5 December 2026 stay: `period` is the one pattern, the stressed period is blue, a surface without a pattern is allowed.

## Sources

- rj-design-system `tokens.json` (`color.light`, `color.dark`: `bg`, `border-strong`, `accent`, `accent-ink`, `accent-contrast`), `README.md` (no radii, no gradients).
- content-studio `studio/public/content-system.js` (`SIZES`, `COVER` for the crops; `ICON.dot` for the period), `studio/brands/rj.js` (`media.motion.akzent`), `visuals.md` (section "Logo im Bild").
- brand book 01.12.2026: sections "Farbe", "Nicht übernommen".
- WCAG 2.2, success criterion 1.4.11 (non-text contrast, 3 : 1) as the yardstick for the contrast limits. Contrast computed by `test/brand-patterns.test.mjs`.
