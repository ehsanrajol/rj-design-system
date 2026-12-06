# 03 Logo Clearspace

RJ. Brand Standard, area 3 of 15. Overview: [README](README.md).

## Purpose

Clearspace and minimum size keep the lockup and the app icon readable and free of other elements.

## Rules

- Nothing enters the clearspace: no type, no image edge, no other mark. It is measured from the edges of the file.
- The unit comes from the mark itself. P is the diameter of the brand period after the letters.
- Clearspace: 2 P on every side. Lockup: 22.4 of 79.15, that is 0.28 × the lockup height. App icon: 74 of 512, that is 0.14 × the edge. Decided by the owner on 05.12.2026.
- The website header keeps 2 P at every breakpoint (free space above and below the lockup: 20.3, 14.2, 15.1 and 17 px; 2 P needs 14, 12.4, 11.3 and 10.2 px).
- Not chosen: ½ X on every side, where X is the cap height of the letters (0.37 × the lockup height). It needs 16.2 px at the 46 px step of the website header, where 14.2 px are free.
- Minimum size on screen: lockup 32 px high, app icon 16 px. Decided by the owner on 05.12.2026. At 24 px the name of the lockup is no longer legible in a render at real size.
- The lockup minimum equals the smallest use today: `--brand-size: 34px` renders 32.3 px high.
- Minimum size in print: lockup 10 mm high, app icon 6 mm. Decided by the owner on 06.12.2026; no print proof is needed for the approval. At 10 mm the name is set at about 3.5 mm.
- Below the lockup minimum the app icon takes its place.
- Rendered examples of every rule: `examples/brand/identity.html`, sections "Clearspace" and "Minimum size".

## Assets

- Example page with the diagrams: `examples/brand/identity.html`.
- The diagrams use `brand/rj-lockup-ink.svg` and `brand/rj-icon.svg` unchanged.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | The same clearspace on every ground. On a photo the 3 : 1 rule of area 1 covers the clearspace too. |
| Topic | The same for every topic. |
| Audience | The same for every audience. |
| Format and size | Screen, decided: lockup from 32 px, icon from 16 px. Print, decided: lockup from 10 mm, icon from 6 mm. The clearspace scales with the mark. |
| Language and direction | The same in every language. The lockup stays left to right. |

## Do and don't

Do:

- Measure the clearspace from the edges of the file.
- Switch to the app icon below the lockup minimum.

Don't:

- Do not place type, an image edge or another mark inside the clearspace.
- Do not use the lockup below 32 px on screen. Do not use it below 10 mm in print.

## Fallback

Below the lockup minimum: the app icon. Below the icon minimum: the mark is not used.

## Status

`approved`

Approved by the owner on 06.12.2026 in the decision sheet (artifact "RJ. Brand Entscheidungen"). Clearspace 2 P on every side and the screen minimum (lockup 32 px, app icon 16 px), both decided on 05.12.2026; print minimum lockup 10 mm high and app icon 6 mm, without a print proof.

## Sources

- rj-design-system `brand/rj-lockup-ink.svg`, `brand/rj-icon.svg` (measured: X, P, view box).
- ehsanrajol.com `dist/brand.css` (lockup sizes), `dist/style.css` (`.site-header` heights 90, 72 and 70 px).
- Renders at real size in Chromium, 05.12.2026: `examples/brand/identity.html`, section "Minimum size".
