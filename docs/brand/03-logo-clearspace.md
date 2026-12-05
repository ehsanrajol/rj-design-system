# 03 Logo Clearspace

RJ. Brand Standard, area 3 of 15. Overview: [README](README.md).

## Purpose

Clearspace and minimum size keep the lockup and the app icon readable and free of other elements.

## Rules

- Nothing enters the clearspace: no type, no image edge, no other mark. It is measured from the edges of the file.
- Two units come from the mark itself. P is the diameter of the brand period after the letters. X is the cap height of the letters.
- Option A, recommended: clearspace 2 P on every side. Lockup: 22.4 of 79.15, that is 0.28 × the lockup height. App icon: 74 of 512, that is 0.14 × the edge.
- Option B: clearspace ½ X on every side. Lockup: 29.37 of 79.15, that is 0.37 × the lockup height. App icon: 100.45 of 512, that is 0.2 × the edge.
- Why A is recommended: the website header keeps 2 P at every breakpoint (free space above and below the lockup: 20.3, 14.2, 15.1 and 17 px; 2 P needs 14, 12.4, 11.3 and 10.2 px). Option B needs 16.2 px at the 46 px step, where 14.2 px are free.
- The owner chooses one option. Until then no option is binding.
- Minimum size on screen: lockup 32 px high, app icon 16 px. At 24 px the name of the lockup is no longer legible in a render at real size.
- The lockup minimum equals the smallest use today: `--brand-size: 34px` renders 32.3 px high.
- Minimum size in print: lockup 8 mm high, app icon 5 mm. At 8 mm the name is set at about 2.8 mm, the period after "Rajol" is 0.25 mm and the divider 0.15 mm wide. A print proof does not exist: `open`.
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
| Format and size | Screen: lockup from 32 px, icon from 16 px. Print: lockup from 8 mm, icon from 5 mm. The clearspace scales with the mark. |
| Language and direction | The same in every language. The lockup stays left to right. |

## Do and don't

Do:

- Measure the clearspace from the edges of the file.
- Switch to the app icon below the lockup minimum.

Don't:

- Do not place type, an image edge or another mark inside the clearspace.
- Do not use the lockup below 32 px or 8 mm.

## Fallback

Below the lockup minimum: the app icon. Below the icon minimum: the mark is not used.

## Status

`proposed`

Both clearspace options and all minimum sizes are new proposals of 05.12.2026. They wait for the owner's decision: one clearspace option, and the minimum sizes. Open: a print proof.

## Sources

- rj-design-system `brand/rj-lockup-ink.svg`, `brand/rj-icon.svg` (measured: X, P, view box).
- ehsanrajol.com `dist/brand.css` (lockup sizes), `dist/style.css` (`.site-header` heights 90, 72 and 70 px).
- Renders at real size in Chromium, 05.12.2026: `examples/brand/identity.html`, section "Minimum size".
