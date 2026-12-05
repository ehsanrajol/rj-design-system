# 02 Logomark

RJ. Brand Standard, area 2 of 15. Overview: [README](README.md).

## Purpose

The logomark is the square app icon: two letters and the brand period. It stands where the lockup does not fit: favicon, home screen and app switcher.

## Rules

- A square in the accent `#192BC2`, no radius. Two letters in white in Jost 600, followed by the round brand period in white.
- The letters are paths; the files need no font.
- Icons are generated, never rebuilt by hand: `npm run icons` in content-studio writes the SVG and PNG files in 180 px and 512 px.
- Measures (`ICON`): edge 512, letter size 0.56 × edge, weight 600, line height 0.86, period 0.13 × font size, gap 0.035 × font size, period rise 0.1.
- One icon per product: RJ. for ehsanrajol.com, ST. for the Content Studio, OS. for EOS, LR. for Learning.
- Finding: the brand book lists three icons (RJ., ST., OS.). content-studio `assets/brand/` ships four, also LR. Code wins: four icons.
- Finding: the AppShell names four app targets (EOS, Studio, Style, Learning). No icon file for Style was found. `open`.
- App logo tile in the AppShell switcher: accent ground, two letters and the period in the contrast colour, 12 px in weight 500, at least 28 px wide, no radius. Finding: weight 500 here, 600 in the icon files. Recorded as is.
- The brand period is the only round shape of the brand.

## Assets

- `rj-icon.svg`, `st-icon.svg`, `os-icon.svg`, `lr-icon.svg`, each with `-180.png` and `-512.png`, in content-studio `assets/brand/`.
- `dist/favicon.svg` and `dist/apple-touch-icon.png` in ehsanrajol.com.
- This package ships no icon file. The AppShell draws the tile with `.rj-shell__app-logo`.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | One variant: accent square with white letters and period. Any other ground: `open`. |
| Topic | One icon per product, as listed under Rules. A new product needs its own two letters: `open` until decided. |
| Audience | `open`: no rule per audience. |
| Format and size | SVG, PNG 180 px (apple-touch-icon) and 512 px. Tile in the AppShell from 28 px width. Minimum size: `open`. |
| Language and direction | Latin letters in every language. A direction rule for the icon: `open`. |

## Do and don't

Do:

- Generate icons with `npm run icons`.
- Keep the square corners and the round period.

Don't:

- No radius on the square.
- No icon without the period.
- No hand-built copy.

## Fallback

`open`. No fallback is defined. A case not listed here is not produced until the owner decides.

## Status

`proposed`

The icons are in use. The rules are written down here from the sources and wait for the owner's approval as part of this standard. Open: minimum size, other grounds, the Style icon, the weight finding.

## Sources

- brand book 01.12.2026: section "Logo und Icons", assets "Logos".
- content-studio `studio/public/content-system.js` (`ICON`), `assets/brand/`, `package.json` (script `icons`).
- rj-design-system `src/app-shell.css` (`.rj-shell__app-logo`), `README.md` (app targets).
