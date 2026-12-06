# 13 Brand Billboard

RJ. Brand Standard, area 13 of 15. Overview: [README](README.md).

## Purpose

The billboard shows one message at a glance, from a distance and in a few seconds.

## Rules

- Sizes (owner, 06.12.2026): 18/1 large billboard 356 × 252 cm (landscape) and City-Light poster 119 × 175 cm (portrait). Template: `examples/brand/billboard.html`. The ratio is the one parameter of the template.
- One message per billboard.
- Readability rule: at most 7 words in the message. Set by the owner on 06.12.2026.
- Readability rule: the message is set at least 12 % of the billboard height (type height relative to the height). Set by the owner on 06.12.2026.
- Layout: the message top left, the address bottom left, the lockup bottom right. Every measure is a share of the height: margin 14 %, type size 22 % (capital letters 15 % high), lockup 16 %.
- The lockup is always present, with the clearspace of area 3 (2 P on every side, 0.28 × the lockup height). The value is taken from `03-logo-clearspace.md` and depends on it.
- A photo is optional. On a photo the 3 : 1 contrast rule of area 1 applies. Stock photos and AI-generated scenes or people are not allowed.
- Print colour values: as in area 6 (accent Pantone 2736 C, CMYK 87/78/0/24).
- Order of realisation of the applications (owner, 06.12.2026): business card, then slides, then merch, then billboard.
- Nothing is printed or ordered by this area.

## Assets

- Template page: `examples/brand/billboard.html`, with a light, a dark and an accent ground and one photo stand-in.
- The photo ground is a flat stand-in, because the package ships no photo.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Light, dark, accent and photo. Ink lockup on light, white lockup on dark, accent and photo. |
| Topic | One template for every topic; only the message changes. |
| Audience | One template for every audience; only the message changes. |
| Format and size | 18/1 large billboard 356 × 252 cm and City-Light poster 119 × 175 cm. The template page still uses 3 : 1 as a stand-in. Other sizes are not produced until the owner decides. |
| Language and direction | The template is left to right. The lockup is never mirrored. |

## Do and don't

Do:

- Keep one message and at most 7 words.
- Set the message at 12 % of the height or larger.

Don't:

- Do not add a second message, a list or small print.
- Do not use a photo that breaks the 3 : 1 contrast rule behind the message.

## Fallback

A billboard without a photo uses the dark ground. A message over the word limit is shortened, not set smaller. A size not listed here is not produced until the owner decides.

## Status

`approved`

Approved by the owner on 06.12.2026 in the decision sheet (artifact "RJ. Brand Entscheidungen"). Sizes 18/1 large billboard 356 × 252 cm and City-Light poster 119 × 175 cm; readability at most 7 words and type at least 12 % of the height. The billboard is fourth in the order of realisation.

## Sources

- `03-logo-clearspace.md` (clearspace), `01-primary-logo.md` (contrast on photos).
- rj-design-system `brand/rj-lockup-ink.svg`, `brand/rj-lockup-white.svg`, `tokens.css`.
- Brief EHS-2400 (landscape, one message, lockup, optional photo, readability rule).
