# 14 Brand Merch

RJ. Brand Standard, area 14 of 15. Overview: [README](README.md).

## Purpose

Merch carries the mark on flat goods: a tote bag, a T-shirt and a sticker.

## Rules

- Three flat templates in `examples/brand/merch.html`: tote bag, T-shirt and sticker. Each names placement, size and allowed colours.
- Placement: tote bag, centred on the front, upper half. T-shirt, centred on the chest. Sticker, the mark fills the sticker with its clearspace. Entscheidung von EOS: these placements are the smallest safe proposal.
- Size: the lockup is at least 8 mm high (print minimum of area 3, a proposal until a print proof exists). Tote bag: lockup 120 mm wide on a bag of 380 × 420 mm. T-shirt: lockup 100 mm wide. Sticker: app icon 50 mm wide. Entscheidung von EOS: the widths are proposals, the owner has not set a value.
- Sticker: square as supplied, or cut round. The square one is the fallback.
- Clearspace: 2 P on every side (area 3). The value is taken from `03-logo-clearspace.md` and depends on it.
- Allowed colours: the lockup in ink on light goods, in white on dark goods and on the accent `#192bc2`. Goods: light, dark, accent.
- Print colour values (CMYK, Pantone): `open`.
- Order of realisation of areas 12 to 15: `open`. This is the owner's decision.
- Nothing is printed or ordered by this area.

## Assets

- Template page: `examples/brand/merch.html`.
- The page uses `brand/rj-lockup-ink.svg`, `brand/rj-lockup-white.svg` and `brand/rj-icon.svg` unchanged.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Light, dark and accent goods. Ink or white mark as in the rules. |
| Topic | `open` |
| Audience | `open` |
| Format and size | Tote bag, T-shirt and sticker, sizes as in the rules. Other goods: `open`. |
| Language and direction | `open` |

## Do and don't

Do:

- Keep the clearspace around the mark.
- Use the app icon on the sticker.

Don't:

- Do not recolour the mark outside the allowed colours.
- Do not produce a good that is not listed.

## Fallback

A good on a ground without a rule uses the light ground with the ink lockup. A good, a size or a colour not listed here is not produced until the owner decides.

## Status

`proposed`

The templates are written down and wait for the owner's approval. Entscheidung von EOS: `proposed`, not `defined, not produced`, because no real need is documented. Open: the order of realisation, the sizes in mm as final values, CMYK and Pantone values, a print proof.

## Sources

- `03-logo-clearspace.md` (clearspace, print minimum), `06-color-palette.md` (accent).
- rj-design-system `brand/rj-lockup-ink.svg`, `brand/rj-lockup-white.svg`, `brand/rj-icon.svg`, `tokens.css`.
- Brief EHS-2400 (flat templates, placement, size, allowed colours).
