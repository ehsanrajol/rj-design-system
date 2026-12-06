# 10 Social Media Page Banners

RJ. Brand Standard, area 10 of 15. Overview: [README](README.md).

## Purpose

Page banners are the header images of social profiles.

## Rules

- One banner template. The size is the only parameter: a new size is one new value, nothing else changes. See `examples/brand/social.html`.
- LinkedIn cover: 1584 × 396 (approved).
- X header: 1500 × 500. GitHub social preview: 1280 × 640. Both come from the same template, approved by the owner on 06.12.2026 and not yet produced.
- The template has four grounds: light, dark, accent and photo. Type and ground take their colours from the tokens of this package.
- Layout: the lockup top left, the message in two lines on the right with one uppercase line below it, the address bottom right. The profile picture covers the lower left corner, so no type stands there.
- The second line of the message takes the highlight `#C5D1FF` on dark and photo, the accent on light and white on the accent.
- Every measure of the template is a share of the height. The example page shows the same template in two other ratios.
- What exists: the LinkedIn cover is generated with `npm run cover` in content-studio. Banner 2000 × 667; all measures scale with the height.
- What exists (`COVER`): `pad` 72, `logo` 80, `headline` in the largest step of the scale (104), `sub` 27, `subTop` 34, `domain` 24.
- What exists: a dark base `#06091D` behind the photo and the highlight `#C5D1FF` for the second line.
- Other profiles (for example Instagram) are not produced until the owner decides. The template takes the size as a parameter and nothing more.
- Print colour values: as in area 6 (accent Pantone 2736 C, CMYK 87/78/0/24).

## Assets

- `linkedin-cover.png`, `linkedin-cover-1584x396.png` and the background `linkedin-cover-bg.jpg` in content-studio `assets/brand/`.
- Rendered template: `examples/brand/social.html`.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Light, dark, accent and photo. The generated cover is the photo on the dark base `#06091D`. |
| Topic | One banner for every topic; only the text changes. |
| Audience | One banner for every audience; only the text changes. |
| Format and size | LinkedIn: 1584 × 396 (template) and 2000 × 667 (generated). X header 1500 × 500 and GitHub social preview 1280 × 640 from the same template. Other platforms are not produced until the owner decides. |
| Language and direction | One banner for every language; only the text changes. The lockup stays left to right. |

## Do and don't

Do:

- Change the size in the one parameter.
- Keep the text short; the banner is read at small size.

Don't:

- No stock photos, no AI-generated scenes or people.
- No size for a platform without a decision of the owner.

## Fallback

A ground without a photo uses the dark ground. A topic or an audience without a rule uses the light ground. A platform or size not listed here is not produced until the owner decides.

## Status

`approved`

Approved by the owner on 06.12.2026 in the decision sheet (artifact "RJ. Brand Entscheidungen"). LinkedIn cover 1584 × 396; X header 1500 × 500 and GitHub social preview 1280 × 640 from the same template, approved and not yet produced; print values as in area 6.

## Sources

- content-studio `studio/public/content-system.js` (`COVER`), `studio/cover.js`, `studio/brands/rj.js` (`media.cover`), `assets/brand/`.
