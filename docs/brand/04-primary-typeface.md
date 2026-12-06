# 04 Primary Typeface

RJ. Brand Standard, area 4 of 15. Overview: [README](README.md).

## Purpose

One typeface sets everything RJ. writes: website, apps, lockup, app icons and content.

## Rules

- One typeface: Jost (SIL OFL 1.1). It is self-hosted as a variable font and never loaded from Google.
- Stack (`--font-sans`): `Jost, -apple-system, BlinkMacSystemFont, "Helvetica Neue", "Segoe UI", Arial, sans-serif`.
- Three weights, with their use:
  - 400: text, labels and actions.
  - 500: headlines, with a tracking of −0.035em.
  - 600: only the outlined "RJ." letters of the lockup file, which need no font. The app icons use 500 (06.12.2026).
- Labels are uppercase with a tracking of +0.08em in the muted colour.
- Arabic is set in IBM Plex Sans Arabic, Persian in Vazirmatn. Both without tracking and with a line height of 1.8. Text runs right to left; the lockup stays left to right.
- Brand period: the period of the lockup is a circle, never a typed character, and takes the colour of the type next to it (see 01 Primary Logo). It is not part of the font.
- Finding: the brand book says post images set text in Inter. content-studio `studio/brands/rj.js` sets `font: 'Jost'` and `display: 'Jost'`. Code wins: Jost applies, post images use Jost.
- Finding (resolved 06.12.2026): `fonts.css` of this package declares the weight range 400 to 500, while the icons used 600. The icons moved to 500, so `fonts.css` covers them; 600 remains only in the outlined "RJ." letters of the lockup file.
- Jost only, also in print. One typeface for all audiences (decided by the owner on 06.12.2026).

## Assets

- `fonts/jost-latin-variable.woff2`, `fonts/jost-OFL.txt` and `fonts.css` in this package.
- Tokens `font.family`, `font.stack`, `font.weight.text` (400) and `font.weight.headline` (500) in `tokens.json`.
- IBM Plex Sans Arabic and Vazirmatn are not part of this package.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | One typeface on every ground. |
| Topic | One typeface for every topic. |
| Audience | One typeface for every audience. |
| Format and size | Screen: the self-hosted variable font. Images and video: Jost in 400, 500 and 600. Print: Jost. |
| Language and direction | EN and DE in Jost, left to right. AR in IBM Plex Sans Arabic and FA in Vazirmatn, right to left. The lockup stays left to right in every language. |

## Do and don't

Do:

- Use the tokens for family and weight.
- Keep 600 for the outlined monogram of the lockup file.

Don't:

- No second typeface for Latin text.
- Do not load fonts from Google.

## Fallback

If Jost cannot load, the system fonts of the stack apply in the listed order: `-apple-system`, `BlinkMacSystemFont`, `"Helvetica Neue"`, `"Segoe UI"`, `Arial`, `sans-serif`. The rules for weight, size and tracking stay the same. Arabic and Persian fall back to the system font of the device until the owner names a stack.

## Status

`approved`

Approved by the owner on 06.12.2026 in the decision sheet (artifact "RJ. Brand Entscheidungen"). Jost only, also in print, one typeface for every audience; the icons use 500, so `fonts.css` with 400 to 500 covers them.

## Sources

- brand book 01.12.2026: section "Typografie".
- rj-design-system `tokens.json` (`font`), `fonts.css`, `fonts/jost-OFL.txt`.
- content-studio `studio/brands/rj.js` (`media.font`, `media.fonts`, `headlineWeight`, `headlineTracking`).
