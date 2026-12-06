# 11 Brand Mockups

RJ. Brand Standard, area 11 of 15. Overview: [README](README.md).

## Purpose

Brand mockups show the identity in context, for presentations and case material. They reuse the templates of areas 9, 10 and 12 to 15.

## Rules

- One page holds all scenes: `examples/brand/mockups.html`. One scene per area 9, 10, 12, 13, 14 and 15, marked `data-area`.
- A scene frames one piece of the template page of its area. The address after `#` names the piece, and the template page shows that piece alone. The template stays the single source; the mockup does not copy its values.
- The context (phone, profile page, desk, posts, rail, stage) is drawn in SVG as line drawings on one fixed dark ground.
- Drawn scenes: only HTML and SVG, no raster image, no external image URL.
- Photo scenes: free mockup files from the internet are allowed (owner decision of 05.12.2026). The finished pictures stand in `docs/brand-mockups/`. The source files are kept privately, because their licence does not allow passing them on.
- The existing frames are enough: phone, browser, card, billboard, merch and conference. No new frames are added (owner, 06.12.2026).
- Scene sizes: the frame of each scene is 4 : 3. The size of the piece inside is the one of its own area.
- Entscheidung von EOS: areas 9 and 10 share `social.html`, because that page holds both templates.
- Nothing is printed, published or ordered by this area.

## Assets

- Page: `examples/brand/mockups.html`, six scenes.
- Templates reused: `social.html` (areas 9 and 10), `business-card.html`, `billboard.html`, `merch.html`, `conference.html`.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | The grounds of the framed template. The context uses the token colours. |
| Topic | The scene stands for the area: social, banner, card, billboard, merch, conference. |
| Audience | One set of scenes for every audience. |
| Format and size | 4 : 3 scene frame. The piece keeps the format of its template. Frames: phone, browser, card, billboard, merch and conference; no new frames. |
| Language and direction | The page is left to right. The lockup is never mirrored. |

## Do and don't

Do:

- Frame the piece of the template page and draw the context in SVG.
- Keep every scene tied to one area.

Don't:

- Do not use photorealistic AI renders.
- Do not use paid mockup files without the owner's consent.
- Do not load an image from outside the package.

## Fallback

A scene without a decided context shows the framed template alone on the dark ground. An area without a template has no scene until the owner decides.

## Status

`approved`

Approved by the owner on 06.12.2026 in the decision sheet (artifact "RJ. Brand Entscheidungen"). The existing frames (phone, browser, card, billboard, merch, conference) are enough; no new frames.

## Sources

- Business card photo scenes: `docs/brand-mockups/business-card/`.
- `examples/brand/social.html`, `business-card.html`, `billboard.html`, `merch.html`, `conference.html`.
- rj-design-system `tokens.css`.
- Brief EHS-2401 (scenes in HTML and SVG only).
