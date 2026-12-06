# RJ. Brand Standard

The brand standard of RJ. in 15 areas. Every area has one file with the same headings. This folder is the documented source of the standard. Tokens, fonts and components stay where they are in this package.

Every value in these files comes from a source that the file names. No value is invented. A value that no source holds reads `open`.

## The 15 areas

| # | Area | File | Status |
| --- | --- | --- | --- |
| 1 | Primary Logo | [01-primary-logo.md](01-primary-logo.md) | `approved` |
| 2 | Logomark | [02-logomark.md](02-logomark.md) | `approved` |
| 3 | Logo Clearspace | [03-logo-clearspace.md](03-logo-clearspace.md) | `approved` |
| 4 | Primary Typeface | [04-primary-typeface.md](04-primary-typeface.md) | `approved` |
| 5 | Typeface Hierarchy | [05-typeface-hierarchy.md](05-typeface-hierarchy.md) | `approved` |
| 6 | Color Palette | [06-color-palette.md](06-color-palette.md) | `approved` |
| 7 | Brand Imagery | [07-brand-imagery.md](07-brand-imagery.md) | `approved` |
| 8 | Graphic Patterns | [08-graphic-patterns.md](08-graphic-patterns.md) | `approved` |
| 9 | Social Media Creatives | [09-social-media-creatives.md](09-social-media-creatives.md) | `approved` |
| 10 | Social Media Page Banners | [10-social-media-page-banners.md](10-social-media-page-banners.md) | `approved` |
| 11 | Brand Mockups | [11-brand-mockups.md](11-brand-mockups.md) | `approved` |
| 12 | Business Card | [12-business-card.md](12-business-card.md) | `approved` |
| 13 | Brand Billboard | [13-brand-billboard.md](13-brand-billboard.md) | `approved` |
| 14 | Brand Merch | [14-brand-merch.md](14-brand-merch.md) | `approved` |
| 15 | Conference Display | [15-conference-display.md](15-conference-display.md) | `approved` |

## Machine readable standard

`brand/standard.json` (import `@ehsanrajol/rj-design-system/brand/standard.json`) holds colours, fonts, type roles, assets, clearspace, print values and one status per variant: `approved`, `proposed` or `open`. All grounds (light, dark, accent, photo, and night for the LinkedIn cover only), the pattern and the LinkedIn, X and GitHub banners are `approved`. Other banners are `open` until the owner decides. `test/brand-standard.test.mjs` checks the file.

<!-- Entscheidung von EOS: the status overview of the 15 areas stays in the table below, because test/brand-docs.test.mjs allows only this README and the 15 area files in this folder; no status.md. -->

Inter against Jost: settled, Jost applies. The brand book says Inter for post images, the code of content-studio sets Jost, and the code wins (see [04-primary-typeface.md](04-primary-typeface.md)).

## Status

| Status | Meaning |
| --- | --- |
| `open` | No rule yet. The file records only what exists. |
| `proposed` | The rule is written down with its sources and waits for the owner's approval. This includes rules that products already use. |
| `approved` | The owner has approved the area with its variants and its fallback. |
| `defined, not produced` | The standard of the area is approved. No piece has been produced or published yet. |

How a rule moves:

1. `open` to `proposed`: the rule, its assets, its variants and its fallback are written down, each value with a source, and examples exist.
2. `proposed` to `approved`: the owner decides. The decision is noted with its date under Status in the area file.
3. An approved application that has not been produced yet reads `defined, not produced`.
4. A change to an approved rule starts again at `proposed`.

Only the owner approves.

## Variant model

Every area names its allowed variants along five axes. An axis without a rule reads `open`.

| Axis | Question |
| --- | --- |
| Ground and colour | On which grounds of the palette does it stand, and in which colours? |
| Topic | Does it change with the topic or the product? |
| Audience | Does it change with the audience? |
| Format and size | Which formats and sizes are allowed, from the smallest to the largest use? |
| Language and direction | What happens in EN, DE, AR and FA, left to right and right to left? |

## Template

Every area file has these headings, in this order:

1. Purpose
2. Rules
3. Assets
4. Variants
5. Do and don't
6. Fallback
7. Status
8. Sources

A finding names a difference between two sources. Where code and the brand book differ, the code wins and the finding stays in the file.

## Sources

- "brand book 01.12.2026": the RJ. Design System brand book, state of 1 December 2026.
- File paths name the repository first: rj-design-system (this package), ehsanrajol.com, content-studio.

Rendered examples of areas 1 to 3: `examples/brand/identity.html`. Areas 9 and 10: [examples/brand/social.html](../../examples/brand/social.html). Area 12: [examples/brand/business-card.html](../../examples/brand/business-card.html). Area 13: [examples/brand/billboard.html](../../examples/brand/billboard.html). Area 14: [examples/brand/merch.html](../../examples/brand/merch.html). Area 15: [examples/brand/conference.html](../../examples/brand/conference.html). Area 11, scenes of areas 9, 10 and 12 to 15: [examples/brand/mockups.html](../../examples/brand/mockups.html). The order of realisation of areas 12 to 15 was decided by the owner on 06.12.2026: business card, then slides, then merch, then billboard. The logo files are in `brand/`.

Rendered examples of areas 7 and 8: `examples/brand/imagery-and-patterns.html`. The pattern generators are in `src/patterns.js`.

`test/brand-docs.test.mjs` fails when an area file or a heading is missing, when a variant axis is missing, or when a status is not one of the four above.
