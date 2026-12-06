# 02 Logomark

RJ. Brand Standard, area 2 of 15. Overview: [README](README.md).

## Purpose

The logomark is the square app icon: two letters and the brand period. It stands where the lockup does not fit: favicon, home screen, app switcher and every size below the lockup minimum.

## Rules

- A square in the accent `#192BC2`, no radius. Two letters in white in Jost 500, followed by the round brand period in white.
- The letters are paths; the files need no font. The icon is used as a file, unchanged.
- Icons are generated, never rebuilt by hand: `npm run icons` in content-studio writes the SVG and PNG files in 180 px and 512 px.
- Measures (`ICON`): edge 512, letter size 0.56 × edge, weight 500, line height 0.86, period 0.13 × font size, gap 0.035 × font size, period rise 0.1.
- Measured in the files (512 × 512): cap height X = 200.9, brand period P = 37.
- One icon per product: RJ. for ehsanrajol.com, ST. for the Content Studio, OS. for EOS, LR. for Learning, SY. for Style.
- Grounds: the square carries its own ground. Allowed on light, paper, dark, night and photo. Not allowed on the accent, where the square disappears; the white lockup takes its place. Example: `examples/brand/identity.html`, section "Logomark".
- Clearspace and minimum size: see area 3.
- Finding: the brand book lists three icons (RJ., ST., OS.). content-studio `assets/brand/` ships four, also LR. Code wins.
- Finding (resolved 06.12.2026): the AppShell names four app targets (EOS, Studio, Style, Learning) and no icon file for Style existed. The owner decided on five icons: RJ., ST., OS., LR. and SY. (`brand/sy-icon.svg`).
- App logo tile in the AppShell switcher: accent ground, two letters and the period in the contrast colour, 12 px in weight 500, at least 28 px wide, no radius. Finding (resolved 06.12.2026): the tile used weight 500 and the icon files 600. The owner decided on 500: the icon files were regenerated in Jost 500 (`npm run icons` in content-studio with `ICON.weight` 500), so tile and icon files now agree.
- The brand period is the only round shape of the brand.

## Assets

- `brand/rj-icon.svg`, `brand/st-icon.svg`, `brand/os-icon.svg`, `brand/lr-icon.svg` and `brand/sy-icon.svg` in this package, exported as `@ehsanrajol/rj-design-system/brand/*`. Byte-identical to content-studio `assets/brand/`; `test/brand-assets.test.mjs` checks the hashes.
- PNG files in 180 px and 512 px in content-studio `assets/brand/`. Not in this package.
- `dist/favicon.svg` and `dist/apple-touch-icon.png` in ehsanrajol.com.
- Example page: `examples/brand/identity.html`.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Letters on the square: 9.7 : 1. Square on light `#f7f7f5`: 9.04 : 1. Square on paper: 9.7 : 1. Square on dark `#0a0d16`: 2 : 1 and on night `#06091d`: 2.03 : 1, allowed because the letters carry the icon. On the accent: 1 : 1, not allowed. |
| Topic | One icon per product, as listed under Rules. A new product needs its own two letters, not produced until the owner decides. |
| Audience | One icon set for every audience. |
| Format and size | Screen: from 16 px. Print: from 6 mm (area 3). SVG, and PNG in 180 px and 512 px. Tile in the AppShell from 28 px width. |
| Language and direction | Latin letters in every language. The icon is never mirrored. |

## Do and don't

Do:

- Generate icons with `npm run icons`.
- Keep the square corners and the round period.
- Use the icon where the lockup would fall below 32 px or 10 mm.

Don't:

- No radius on the square.
- No icon without the period.
- No hand-built copy.
- Not on the accent ground.
- Rendered example: `examples/brand/identity.html`, section "Misuse".

## Fallback

On the accent ground the white lockup replaces the icon. A size below 16 px or 6 mm is not produced.

## Status

`approved`

Approved by the owner on 06.12.2026 in the decision sheet (artifact "RJ. Brand Entscheidungen"). Five icons (RJ., ST., OS., LR. and SY.), all in Jost 500 like the AppShell tile; print minimum 6 mm.

## Sources

- brand book 01.12.2026: section "Logo und Icons", assets "Logos".
- rj-design-system `brand/*-icon.svg` (measured geometry).
- content-studio `studio/public/content-system.js` (`ICON`), `assets/brand/`, `package.json` (script `icons`).
- rj-design-system `src/app-shell.css` (`.rj-shell__app-logo`), `README.md` (app targets), `tokens.json`. Contrast: WCAG 2.2 relative luminance, computed 05.12.2026.
