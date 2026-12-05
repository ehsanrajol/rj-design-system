# 05 Typeface Hierarchy

RJ. Brand Standard, area 5 of 15. Overview: [README](README.md).

## Purpose

The hierarchy gives every text role one size and one weight, so that large type carries the design.

## Rules

- Brand book scale, one scale for everything, with nine roles: `display-xl`, `display-l`, `heading-xl`, `heading-l`, `heading-m`, `lead`, `body` (17 px), `small` (14 px), `label` (12 px). One size per role, no sizes in between.
- Large steps scale in code with `clamp()`; the brand book names the maximum. The pixel values of `display-xl` to `lead` are not recorded here: `open`.
- Package scale (`foundation.font-size`): `xs` 12 px, `sm` 13 px, `md` 16 px, `lg` 18 px, `xl` 24 px. Line heights: `tight` 1.2, `normal` 1.5.
- Finding: the two scales differ (`body` 17 px and `md` 16 px, `small` 14 px and `sm` 13 px). Both are recorded as they are. No token is renamed or changed here. The mapping of roles to tokens is `open`.
- Weights by role: 400 for text, labels and actions; 500 for headlines with −0.035em. Labels are uppercase with +0.08em in the muted colour.
- Introductions are set in `lead`, at most 580 px wide.
- Headlines are short sentences that end with a period.
- Content images (1080 × 1350): headline in five steps of 104, 88, 76, 64 and 52 px by length (up to 40, 70 and 100 characters, and above). Sub text 44 px, note 26 px, large number 220 px, tag 26 px uppercase in weight 500.

## Assets

- Tokens `--font-size-xs` to `--font-size-xl` and `--line-height-tight`, `--line-height-normal` in `tokens.css`.
- `TEXT` in content-studio `studio/public/content-system.js`.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Muted type on the accent is 70 % of the type colour. `title-muted-dark` only for display titles from 72 px on the dark ground. |
| Topic | `open`: no rule per topic. |
| Audience | `open`: no rule per audience. |
| Format and size | Website: brand book scale with `clamp()`. Apps and components: package scale. Content images: headline steps as listed. Print: `open`. |
| Language and direction | Arabic and Persian without tracking, line height 1.8. |

## Do and don't

Do:

- Pick one role per text.
- Let long headlines step down, never up.

Don't:

- No size between two steps.
- No bold in running text.

## Fallback

`open`. No fallback is defined. A case not listed here is not produced until the owner decides.

## Status

`proposed`

Both scales are in use. They are written down here from the sources and wait for the owner's approval as part of this standard. Open: the mapping between the two scales, the values of the large steps, print.

## Sources

- brand book 01.12.2026: sections "Typografie", "Inhalt und Ton".
- rj-design-system `tokens.json` (`foundation.font-size`, `foundation.line-height`).
- content-studio `visuals.md` (section "Grundraster"), `studio/public/content-system.js`.
