# 01 Primary Logo

RJ. Brand Standard, area 1 of 15. Overview: [README](README.md).

## Purpose

The primary logo is the RJ. lockup. It identifies Ehsan Rajol on the website, in every app and on content.

## Rules

- Structure: monogram "RJ" with the brand period, a divider, and the two-line name "Ehsan / Rajol." with the brand period.
- The lockup is set type, not a picture. Typeface Jost: monogram in weight 600, name in weight 500 at 0.32 × the monogram size.
- Brand period: a circle of 0.13 × font size, 0.035em after the last letter, on the baseline. It is never a typed character. It always has the colour of the type next to it (`currentColor`). It follows "RJ" and "Rajol".
- The lockup is used as a file, unchanged. Two files: ink and white.
- Measured in the file (view box 187.86 × 79.15): cap height of the monogram X = 58.73, brand period after "RJ" P = 11.2, divider 1.5 wide and 61.5 high. The divider is `#D5D6D4` in the ink file and `#EDF1FF` at 40 % in the white file.
- Finding (resolved 06.12.2026): the period after "Rajol" measured 2.5 in the file, about 0.09 × the name size, against the rule of 0.13. The owner decided that the rule applies: the period after "Rajol" is 0.13 × the name size, and the lockup files were changed to match.
- Grounds: ink on light and paper. White on dark, night, accent and photo. Every other pair is not allowed. Contrast values: see Variants. Example: `examples/brand/identity.html`, section "Primary logo".
- Photo: own photos only (decided by the owner on 05.12.2026). The white lockup stands on a calm area. The lightest point behind the lockup and its clearspace gives at least 3 : 1 against white. If the photo does not offer that, a scrim darkens the area or the lockup moves.
- Clearspace and minimum size: see area 3. Below the minimum size the app icon takes the place of the lockup.
- The size changes through one value only (`--brand-size`). Website header: 52 px, 46 px up to 760 px viewport width, 42 px up to 540 px, 38 px up to 360 px. Website footer: 40, 38, 36 and 34 px at the same steps. Apps: 34 px.
- On the website the lockup renders from one SVG with the ratio 187.86 : 79.15 at a height of 0.95 × the size.
- The lockup always has `dir="ltr"`, also on right-to-left pages. It is never mirrored.
- App lockup of this package (AppShell): "RJ." with the period, a divider and the app name, linked to the home page of the app. Monogram 24 px in weight 500, app name 16 px in weight 400, period 0.16em with a gap of 0.06em.
- Finding (resolved 06.12.2026): the app lockup in `src/app-shell.css` differs from the brand book (weight 500 instead of 600, period 0.16em and gap 0.06em instead of 0.13 and 0.035em). The owner decided that the app lockup stays as it is in `src/app-shell.css`, in weight 500; the lockup files keep their letters.

## Assets

- `brand/rj-lockup-ink.svg` and `brand/rj-lockup-white.svg` in this package, exported as `@ehsanrajol/rj-design-system/brand/*`. Byte-identical to content-studio `studio/public/brand/`; `test/brand-assets.test.mjs` checks the hashes.
- `rj-lockup.svg` (`currentColor`) in content-studio `studio/public/brand/` and as a symbol in ehsanrajol.com `dist/assets/rj-lockup.svg`. Not in this package.
- Example page: `examples/brand/identity.html`.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Allowed: ink on light `#f7f7f5` (16.42 : 1), ink on paper `#ffffff` (17.61 : 1), white on dark `#0a0d16` (19.41 : 1), white on night `#06091d` (19.73 : 1), white on accent `#192bc2` (9.7 : 1), white on photo with at least 3 : 1. Not allowed: ink on accent (1.82 : 1), ink on dark (1.1 : 1), white on light (1.07 : 1). |
| Topic | One lockup for every topic. |
| Audience | One lockup for every audience. |
| Format and size | Screen: from 32 px lockup height. Print: from 10 mm (area 3). Content images: one size (72), bottom left. LinkedIn cover: 80 at a banner height of 667. Largest size: no limit; the file is a vector. |
| Language and direction | One lockup for EN, DE, AR and FA. Always left to right, never mirrored. |

## Do and don't

Do:

- Use the lockup files. Change the size through `--brand-size` only.
- Keep type and periods in one colour: ink, or white on dark grounds, accent and photos.
- Keep the clearspace of area 3 free.

Don't:

- Do not stretch, rotate or mirror the lockup.
- Do not recolour it. Ink or white only.
- Do not rebuild it in another typeface or by hand.
- Never a typed period instead of the circle. Never without the periods.
- Do not write the brand as running text "RJ. | Ehsan Rajol.".
- Do not place it on a busy ground or on a photo area below 3 : 1.
- Rendered examples of each: `examples/brand/identity.html`, section "Misuse".

## Fallback

A size below the minimum uses the app icon (area 2). A ground that is not listed uses a light or a dark panel of the palette behind the lockup. A case that neither covers is not produced until the owner decides.

## Status

`approved`

Approved by the owner on 06.12.2026 in the decision sheet (artifact "RJ. Brand Entscheidungen"). The period after "Rajol" is 0.13 × the name size and the lockup files match it; the app lockup keeps weight 500; the photo rule uses own photos only and no sample photo ships in this package.

## Sources

- brand book 01.12.2026: sections "Der Markenpunkt", "Logo und Icons", component BrandLockup.
- rj-design-system `brand/rj-lockup-ink.svg`, `brand/rj-lockup-white.svg` (measured geometry and colours).
- rj-design-system `tokens.json` (`color.light.bg`, `color.light.surface`, `color.dark.bg`, `accent`). Contrast: WCAG 2.2 relative luminance, computed 05.12.2026.
- ehsanrajol.com `dist/brand.css` (sizes, SVG ratio), `dist/style.css` (night `#06091d`).
- rj-design-system `src/app-shell.css` (`.rj-shell__brand`, `.rj-shell__dot`).
- content-studio `visuals.md` (lockup on images), `studio/public/content-system.js` (`COVER`).
- WCAG 2.2, success criterion 1.4.11 (non-text contrast, 3 : 1) as the basis of the photo rule.
