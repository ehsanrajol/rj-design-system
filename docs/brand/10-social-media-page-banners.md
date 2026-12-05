# 10 Social Media Page Banners

RJ. Brand Standard, area 10 of 15. Overview: [README](README.md).

## Purpose

Page banners are the header images of social profiles.

## Rules

- `open`: a standard exists for no platform. Only the LinkedIn cover exists.
- What exists: the LinkedIn cover is generated with `npm run cover` in content-studio. Banner 2000 × 667; all measures scale with the height.
- What exists (`COVER`): `pad` 72, `logo` 80, `headline` in the largest step of the scale (104), `sub` 27, `subTop` 34, `domain` 24.
- What exists: a dark base `#06091D` behind the photo and the highlight `#C5D1FF` for the second line.

## Assets

- `linkedin-cover.png`, `linkedin-cover-1584x396.png` and the background `linkedin-cover-bg.jpg` in content-studio `assets/brand/`.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | One variant: photo on the dark base `#06091D`. Others: `open`. |
| Topic | `open` |
| Audience | `open` |
| Format and size | LinkedIn: 2000 × 667 and 1584 × 396. Other platforms: `open`. |
| Language and direction | `open` |

## Do and don't

`open`. No list yet.

## Fallback

`open`. No fallback is defined. A case not listed here is not produced until the owner decides.

## Status

`open`

One generated LinkedIn cover exists. A banner standard for all profiles does not.

## Sources

- content-studio `studio/public/content-system.js` (`COVER`), `studio/cover.js`, `studio/brands/rj.js` (`media.cover`), `assets/brand/`.
