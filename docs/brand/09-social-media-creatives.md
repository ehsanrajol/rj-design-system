# 09 Social Media Creatives

RJ. Brand Standard, area 9 of 15. Overview: [README](README.md).

## Purpose

Social media creatives are the images and videos of posts. All formats speak one design language: a design system for content.

## Rules

- Two sources and no other: the brand (`media` in content-studio `studio/brands/rj.js`) for colours, typeface, radius and lockup, and the grammar (`studio/public/content-system.js`) for grid, spacing, type sizes and blocks. No renderer names a colour or a measure itself. A test checks both.
- Platform: LinkedIn only (owner, 06.12.2026).
- One design for every topic, audience and language; only the text changes (owner, 06.12.2026).
- Formats: card, photo, carousel and motion video in 4:5 (1080 × 1350); own video in 9:16 (1080 × 1920).
- Source of the measures: `studio/public/content-system.js`. It holds the margins, the tag, the counter, the headline steps, the text sizes, the block gaps and the lockup position. This file points there and holds no second table of values; where the grammar changes, this file is not edited.
- Margin: one margin on all four sides, for tag, content and lockup (grammar). Own video has its own margin and keeps the top and bottom zones free (grammar).
- Header: the tag on the left, uppercase, with a bar in the accent. On photo and own video the tag is a filled area in the brand colour.
- Counter: with several pages or slides, on the right at the height of the tag, two digits (`01 / 07`). The current number has the type colour, the total is muted.
- Headline: five steps, see area 5. A photo uses one step smaller than the card. Own video: one fixed step.
- Lockup: bottom left, one size for all formats.
- Blocks for carousel and motion video, same types and fields: `headline`, `box`, `vergleich`, `zahl`, `kernsatz`. A page and a slide with the same content look the same.
- Box: paper ground, border in ink, header row with an uppercase label. Comparison: two columns of equal width.
- Own video: subtitles in Jost, white with a light shadow, no box, at most three words. No logo, no tag and no hook text when Ehsan is on screen.
- Motion: one movement per slide, calm. Everything comes out of a mask or fades in softly. No particles, no glow, no cross-fade between slides. Two curves for everything.
- The first three seconds decide. The hook is a sentence or a picture, not a logo intro.
- Covers and app icons are brand material, not posts; their measures live in the same grammar file.

## Assets

- content-studio `studio/public/content-system.js` (grammar), `studio/brands/rj.js` (brand), `studio/public/brand/rj-lockup-ink.svg` and `rj-lockup-white.svg`.
- Rendered variants: `examples/brand/social.html`. It shows the five formats and the card on four grounds, drawn to scale from the grammar. Dark as a ground for posts is not produced until the owner decides. This package ships no template for creatives.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Light ground with ink, accent ground with white type (closing statement), photo with white type over a scrim. Muted type on the accent: see the grammar. |
| Topic | Topics are the content pillars in content-studio `pillars.md`. One design for every topic; only the text changes. |
| Audience | Audiences are in content-studio `audience.md`. One design for every audience; only the text changes. |
| Format and size | 4:5 at 1080 × 1350. 9:16 at 1080 × 1920. Carousel: PDF with 5 to 8 pages at 1080 × 1350. LinkedIn only; other platforms and sizes are not produced until the owner decides. |
| Language and direction | One design for every language; only the text changes. |

## Do and don't

Do:

- Change a design rule in the grammar or the brand first; then it applies to all formats.
- Choose the format per topic first, then text and image.

Don't:

- No rule in one renderer only.
- No logo intro.
- No stock photos, no AI-generated scenes, people, video or avatars.

## Fallback

Better no image than an interchangeable one: the post is text only. When in doubt, the post uses the light ground and the standard card. A format or size not listed here is not produced.

## Status

`approved`

Approved by the owner on 06.12.2026 in the decision sheet (artifact "RJ. Brand Entscheidungen"). LinkedIn only; one design for every topic, audience and language, only the text changes.

## Sources

- content-studio `visuals.md` (sections "Grundraster", "Format-Entscheidung", "Eigenes Video", "Bildtypen").
- content-studio `studio/public/content-system.js`, `studio/brands/rj.js`.
