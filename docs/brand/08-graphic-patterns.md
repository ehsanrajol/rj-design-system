# 08 Graphic Patterns

RJ. Brand Standard, area 8 of 15. Overview: [README](README.md).

## Purpose

A graphic pattern is a repeatable brand element for grounds and surfaces. It gives a plain surface a quiet structure without adding a new shape or a new colour.

## Rules

- Three proposals, built from existing brand elements only. The owner picks one, several or none. Until then no pattern is used in a published piece.
- `period`: the brand period, repeated on a square grid.
- `monogram`: the letters and the period of the app icon, in rows that shift by one cell. Only whole monograms are drawn, a quarter cell away from every edge. The path data is the one of `brand/rj-icon.svg`; nothing is redrawn.
- `grid`: a hairline grid with a few filled squares (6 % of the cells).
- Each surface carries exactly one stressed period, in the blue of the brand. It never sits in the outer ring of cells when the surface has room. With seed 0 a pattern has no stressed period and no filled squares.
- No radii. The only round shape is the brand period. No gradient, no shadow, no photo, no type inside a pattern.
- A pattern is generated, never drawn by hand: `patternSvg(name, { ground, density, crop, seed, clear })` in `src/patterns.js`. The same input gives the same SVG. Invalid input is rejected with a `TypeError` that names the option.
- Grounds: `light`, `dark` and `accent`. The ground `night` has no values in this package (area 6): `open`; `dark` takes its place.
- Colours: tokens of this package only. Lines and letters use `border-strong`, soft squares use `border`, the stressed period uses `accent` on light, `accent-ink` on dark and `accent-contrast` on the accent. On the accent the lines use the white borders of the dark theme.
- Contrast limits: every mark of a pattern stays below 3 : 1 against its ground, so that it is never read as text or as a control. The stressed period reaches at least 3 : 1. A test checks both and fails when the table below is outdated.

| Ground | Line and letters | Soft square | Stressed period |
| --- | --- | --- | --- |
| `light` | 1.52 | 1.25 | 9.04 |
| `dark` | 1.68 | 1.27 | 7.50 |
| `accent` | 1.52 | 1.24 | 9.70 |

- Density: the edge of one cell is 120 (`low`), 80 (`medium`) or 48 (`high`) units of the crop. Low for large formats, high for small ones. The radius of the period is 0.065 of the cell, from the period of the app icon (0.13 of the type size as diameter). In the grid pattern the stressed period is twice that size.
- Crop: `4:5` (1080 × 1350), `1:1` (1080 × 1080), `9:16` (1080 × 1920), `cover` (2000 × 667), or any width and height from 48 to 8000. The grid is centred, so opposite edges cut it the same way.
- Hairline: 2 px at every output size (`vector-effect: non-scaling-stroke`), the border width of the box in the content grammar.
- Type and the lockup never stand on a pattern. They stand in a clear zone of plain ground (`clear`, up to four zones). A clear zone grows outwards to whole cells; a monogram that would touch it is left out. The clearspace of the lockup (area 3) lies inside the clear zone.
- Where a pattern may appear: cover and banner, a slide or a carousel page without running text (hook and closing statement), and print surfaces without text such as the back of a card. Areas 9 to 15 name the pieces.
- Where a pattern does not appear: behind running text, on a photo, under an app icon, in the content of the website and in the interface of the apps.
- One pattern per surface. Two patterns are never combined.
- What exists besides the proposals: hero and contact on the website sit on the ground `night` with a WebGL gradient from the accent. It is described in the brand book only and is not a token. It stays as it is and is not a pattern of this area.
- Finding: the README of this package says no gradients. The website hero uses one. Recorded as is.
- What exists: motion videos use two accents, a bar and the brand period.
- Finding: in the lockup the period always has the colour of the type (content-studio `visuals.md`). The stressed period of a pattern is blue on the light ground. It is part of the proposal and needs the owner's decision.

## Assets

- `src/patterns.js`, exported as `@ehsanrajol/rj-design-system/patterns.js`: `patternSvg`, `patternOptions`, `PATTERN_NAMES`, `PATTERN_GROUNDS`, `PATTERN_DENSITIES`, `PATTERN_CROPS`, `PATTERN_LIMITS`. No imports; runs in the browser and in Node.
- Example page: `examples/brand/imagery-and-patterns.html`, section "Graphic Patterns": every proposal on every ground, the three densities, the four crops, use and misuse.
- This package ships no rendered pattern file. A piece renders its own crop.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | `light`, `dark` and `accent`, with the colours and contrast values under Rules. `night`: `open`, use `dark`. No pattern on a photo. |
| Topic | One set of patterns for every topic. A pattern per topic or product: `open`. The seed gives each piece its own picture. |
| Audience | One set of patterns for every audience. |
| Format and size | Crops `4:5`, `1:1`, `9:16`, `cover` or a free size from 48 to 8000. Density `low`, `medium`, `high`. Which density belongs to which print size: `open` until a print proof exists. |
| Language and direction | A pattern has no reading direction and is never mirrored. The monogram keeps its Latin letters in every language. |

## Do and don't

Do:

- Generate the pattern with `patternSvg`. Keep name, ground, density, crop and seed with the piece, so it can be rendered again.
- Give type and the lockup a clear zone.
- Choose the density by the size of the piece.

Don't:

- No pattern behind running text.
- No pattern on a photo, on the website content or in an app.
- No second pattern and no second stressed period on one surface.
- No recolouring, no rotation, no radius, no gradient.
- Rendered examples: `examples/brand/imagery-and-patterns.html`, section "Not like this".

## Fallback

The plain ground. When a pattern is in doubt, when the ground is not one of the three, or when text has to run across the surface, the surface stays plain.

## Status

`proposed`

Three pattern proposals exist as generators with tests and rendered examples. None is in use. The owner picks one, several or none; until then the area stays `proposed`. Open: the choice, the blue stressed period, the ground `night`, a pattern per topic, the density per print size.

## Sources

- rj-design-system `tokens.json` (`color.light`, `color.dark`: `bg`, `border`, `border-strong`, `accent`, `accent-ink`, `accent-contrast`), `brand/rj-icon.svg` (path data of the monogram), `README.md` (no radii, no gradients).
- content-studio `studio/public/content-system.js` (`SIZES`, `COVER` for the crops; `ICON.dot` for the period; `BOX.border` for the hairline), `studio/brands/rj.js` (`media.motion.akzent`), `visuals.md` (section "Logo im Bild").
- brand book 01.12.2026: sections "Farbe", "Nicht übernommen".
- WCAG 2.2, success criterion 1.4.11 (non-text contrast, 3 : 1) as the yardstick for the contrast limits. Contrast computed by `test/brand-patterns.test.mjs`.
