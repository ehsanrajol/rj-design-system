# 13 Brand Billboard

RJ. Brand Standard, area 13 of 15. Overview: [README](README.md).

## Purpose

The billboard shows one message at a glance, from a distance and in a few seconds.

## Rules

- Landscape format. Template: `examples/brand/billboard.html`. The ratio is the one parameter of the template.
- One message per billboard.
- Readability rule: at most 7 words in the message. Entscheidung von EOS: 7 is the smallest safe proposal, the owner has not set a value.
- Readability rule: the message is set at least 12 % of the billboard height (type height relative to the height). Entscheidung von EOS: 12 % is a proposal, the owner has not set a value.
- Layout: the message top left, the address bottom left, the lockup bottom right. Every measure is a share of the height: margin 14 %, type size 22 % (capital letters 15 % high), lockup 16 %.
- The lockup is always present, with the clearspace of area 3 (2 P on every side, 0.28 × the lockup height). The value is taken from `03-logo-clearspace.md` and depends on it.
- A photo is optional. On a photo the 3 : 1 contrast rule of area 1 applies. Stock photos and AI-generated scenes or people are not allowed.
- Print colour values (CMYK, Pantone): `open`.
- Order of realisation of areas 12 to 15: `open`. This is the owner's decision.
- Nothing is printed or ordered by this area.

## Assets

- Template page: `examples/brand/billboard.html`, with a light, a dark and an accent ground and one photo stand-in.
- The photo ground is a flat stand-in, because the package ships no photo.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Light, dark, accent and photo. Ink lockup on light, white lockup on dark, accent and photo. |
| Topic | `open` |
| Audience | `open` |
| Format and size | Landscape. The template uses 3 : 1 as a stand-in. Real billboard sizes: `open`. |
| Language and direction | `open`. The template is left to right. |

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

`proposed`

The template and the readability rule are written down and wait for the owner's approval. Entscheidung von EOS: `proposed`, not `defined, not produced`, because no real need is documented. Open: the order of realisation, real sizes, CMYK and Pantone values, the two readability limits, a viewing-distance test.

## Sources

- `03-logo-clearspace.md` (clearspace), `01-primary-logo.md` (contrast on photos).
- rj-design-system `brand/rj-lockup-ink.svg`, `brand/rj-lockup-white.svg`, `tokens.css`.
- Brief EHS-2400 (landscape, one message, lockup, optional photo, readability rule).
