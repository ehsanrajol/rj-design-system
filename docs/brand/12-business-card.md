# 12 Business Card

RJ. Brand Standard, area 12 of 15. Overview: [README](README.md).

## Purpose

The business card carries the identity and the contact details in print.

## Rules

- Size: 85 × 55 mm, front and back. Template: `examples/brand/business-card.html`.
- Bleed: 3 mm on every side. Background colour and images run to the bleed edge.
- Safety zone: 5 mm inside the trim edge. No type and no mark sits outside it. Set by the owner on 06.12.2026.
- Front: the lockup, with the clearspace of area 3 (2 P on every side, 0.28 × the lockup height). The value is taken from `03-logo-clearspace.md` and depends on it: if that area changes, this one changes with it.
- Front: the lockup is 12 mm high and stands top left on the safety zone. The brand period, 2.6 mm, stands bottom right on the safety zone.
- Lockup size: at least 10 mm high, the print minimum of area 3.
- Back: a short bar in the accent, the name in 14 pt (weight 500), the role and three contact lines in 8 pt (weight 400), all left on the safety zone. Typeface Jost.
- A mixed card is allowed: accent front with a light back.
- Back: name, role and contact lines from the tokens of this package. The contact values are placeholders in the template; no real person is named.
- Colours come from the tokens: ink on light, white on dark and on the accent (area 1).
- Print colour values: as in area 6 (accent Pantone 2736 C, CMYK 87/78/0/24).
- Order of realisation of the applications (owner, 06.12.2026): business card, then slides, then merch, then billboard.
- Nothing is printed or ordered by this area.

### Lead design

The owner chose this design on 06.12.2026 as the lead piece of the applications. It replaces the look of the template page; the measures in Rules stay until the template is redrawn. Next step: the template page is redrawn in the lead design.

- Front: the letters RJ, very large and cropped by the trim, as liquid metal on night (`#0a0d16`). The metal is mostly light silver, with large, calm waves and a light grain, like the intro and outro background of the website. The brand period is the only blue (`#3a4cf0` on dark).
- Back: light ground, no guide lines. The name in Jost 500, below it three contact lines, one small blue dot bottom right.
- Cut edge: blue (accent `#192bc2`).
- No foil. The metal is printed.
- Role and phone number are placeholders.

Pictures (2400 px, from free mockup files): `../brand-mockups/business-card/`.

| File | Shows |
| --- | --- |
| `flat-front.jpg`, `flat-back.jpg` | Both sides, flat, 85 : 55. |
| `card-front-dark.jpg` | Front, large, dark scene. |
| `card-back-large.jpg` | Back, large, dark scene. |
| `card-stack-blue-edge.jpg` | Both stacks with the blue edge, light scene. |
| `card-on-silver.jpg` | Both sides on silver. |
| `card-hard-light.jpg` | Both sides in hard light. |

Not yet set, and not produced until the owner decides: how the metal is printed (digital silver, metallic ink or a printed image) and the paper.

## Assets

- Template page with front and back in three variants: `examples/brand/business-card.html`.
- The page uses `brand/rj-lockup-ink.svg` and `brand/rj-lockup-white.svg` unchanged.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Light, dark and accent. Ink lockup on light, white lockup on dark and accent. |
| Topic | One card for every topic. |
| Audience | One card for every audience. |
| Format and size | 85 × 55 mm trim, 3 mm bleed (91 × 61 mm with bleed), safety zone 5 mm. Other sizes are not produced until the owner decides. |
| Language and direction | The template is left to right. The lockup is never mirrored. |

## Do and don't

Do:

- Extend the ground to the bleed edge.
- Keep type and mark inside the safety zone.

Don't:

- Do not use the lockup below 10 mm high.
- Do not use a print colour value other than the one of area 6.

## Fallback

A card without a decided variant uses the light ground. A size, a ground or a language not listed here is not produced until the owner decides.

## Status

`approved`

Approved by the owner on 06.12.2026 in the decision sheet (artifact "RJ. Brand Entscheidungen"). Safety zone 5 mm; lockup at least 10 mm high (area 3); the lead design is chosen; order of realisation: business card, then slides, then merch, then billboard. Next step: the template page is redrawn in the lead design.

## Sources

- `03-logo-clearspace.md` (clearspace, print minimum).
- rj-design-system `brand/rj-lockup-ink.svg`, `brand/rj-lockup-white.svg`, `tokens.css`.
- Brief EHS-2400 (size 85 × 55 mm, bleed 3 mm, variants).
- Owner decision of 06.12.2026, Linear EHS-2378 (lead design).
