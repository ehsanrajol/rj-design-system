# 01 Primary Logo

RJ. Brand Standard, area 1 of 15. Overview: [README](README.md).

## Purpose

The primary logo is the RJ. lockup. It identifies Ehsan Rajol on the website, in every app and on content.

## Rules

- Structure: monogram "RJ" with the brand period, a divider, and the two-line name "Ehsan / Rajol." with the brand period.
- The lockup is set type, not a picture. Typeface Jost: monogram in weight 600, name in weight 500 at 0.32 × the monogram size.
- Brand period: a circle of 0.13 × font size, 0.035em after the last letter, on the baseline. It is never a typed character. It always has the colour of the type next to it (`currentColor`). It follows "RJ" and "Rajol".
- The size changes through one value only (`--brand-size`). Website header: 52 px, 46 px up to 760 px viewport width, 42 px up to 540 px, 38 px up to 360 px. Website footer: 40, 38, 36 and 34 px at the same steps. Apps: 34 px.
- On the website the lockup renders from one SVG with the ratio 187.86 : 79.15 at a height of 0.95 × the size, so it is identical everywhere and needs no font.
- The lockup always has `dir="ltr"`, also on right-to-left pages.
- App lockup of this package (AppShell): "RJ." with the period, a divider and the app name, linked to the home page of the app. Monogram 24 px in weight 500, app name 16 px in weight 400, period 0.16em with a gap of 0.06em.
- Finding: the app lockup in `src/app-shell.css` differs from the brand book (weight 500 instead of 600, period 0.16em and gap 0.06em instead of 0.13 and 0.035em). Both are recorded as they are. Which one applies to the app lockup is `open`.

## Assets

- `rj-lockup-ink.svg`, `rj-lockup-white.svg` and `rj-lockup.svg` in content-studio `studio/public/brand/`.
- `dist/assets/rj-lockup.svg` in ehsanrajol.com.
- This package ships no lockup file. The AppShell builds its app lockup from markup and `src/app-shell.css`.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Ink on a light ground. White on night, dark, accent and photo. Type and periods always share one colour. Contrast evidence per ground: `open`. |
| Topic | `open`: no rule per topic. |
| Audience | `open`: no rule per audience. |
| Format and size | Screen sizes as listed under Rules. Content images: one size (72) for all formats, bottom left. LinkedIn cover: 80 at a banner height of 667. Minimum size and print sizes: `open`. |
| Language and direction | One lockup for EN, DE, AR and FA. Always left to right. |

## Do and don't

Do:

- Use the lockup files or the component. Change the size through `--brand-size` only.
- Keep type and periods in one colour: ink, or white on dark grounds, accent and photos.

Don't:

- Do not write the brand as running text "RJ. | Ehsan Rajol.".
- Never without the periods. Never a typed period instead of the circle.
- No typeface other than Jost. Do not rebuild the lockup by hand.

## Fallback

`open`. No fallback is defined. A case not listed here is not produced until the owner decides.

## Status

`proposed`

The rules are in use on the website, in the apps and on content. They are written down here from the sources and wait for the owner's approval as part of this standard. Open: clearspace and minimum size (area 3), contrast evidence, topic and audience variants, the app lockup finding.

## Sources

- brand book 01.12.2026: sections "Der Markenpunkt", "Logo und Icons", component BrandLockup.
- ehsanrajol.com `dist/brand.css` (sizes, SVG ratio).
- rj-design-system `src/app-shell.css` (`.rj-shell__brand`, `.rj-shell__dot`).
- content-studio `visuals.md` (lockup on images), `studio/public/content-system.js` (`COVER`).
