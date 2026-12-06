# 12 Business Card

RJ. Brand Standard, area 12 of 15. Overview: [README](README.md).

## Purpose

The business card carries the identity and the contact details in print.

## Rules

- Size: 85 × 55 mm, front and back. Template: `examples/brand/business-card.html`.
- Bleed: 3 mm on every side. Background colour and images run to the bleed edge.
- Safety zone: 5 mm inside the trim edge. No type and no mark sits outside it. Set by the owner on 06.12.2026.
- Front: the letters RJ in Jost 500, very large and cropped by the trim. Cap height 80 % of the trim height, baseline at 75 %, the R 4 mm past the left trim. The brand period is 0.13 of the letter size, as in the lockup, and sits inside the safety zone.
- Front: liquid metal on night as the standard; ink letters on light or white letters on the accent for a print without metal. On those fronts the period has the colour of the letters.
- Back: always the light ground. The name in 20 pt (weight 500), below it three lines in 8 pt: website (500), role and phone (400). One blue dot, 2.6 mm, bottom right on the safety zone. Typeface Jost.
- A lockup used elsewhere on the card keeps the clearspace of area 3 and is at least 10 mm high, the print minimum of area 3.
- Back: name, role and contact lines from the tokens of this package. The contact values are placeholders in the template; no real person is named.
- Colours come from the tokens: ink on light, white on dark and on the accent (area 1).
- Print colour values: as in area 6 (accent Pantone 2736 C, CMYK 87/78/0/24).
- Order of realisation of the applications (owner, 06.12.2026): business card, then slides, then merch, then billboard.
- Nothing is printed or ordered by this area.

### Lead design

The owner chose this design on 06.12.2026 as the lead piece of the applications. The template page is drawn in it; its measures are in Rules.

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

- Template page with the lead design and the two other fronts: `examples/brand/business-card.html`.
- The letters are the outline of `brand/rj-icon.svg` (Jost 500), unchanged.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Front: metal on night (standard), ink on light, white on accent. Back: light. |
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

A card without a decided variant uses the metal front on night with the light back; a print without metal uses the light front. A size, a ground or a language not listed here is not produced until the owner decides.

## Status

`approved`

Approved by the owner on 06.12.2026 in the decision sheet (artifact "RJ. Brand Entscheidungen"). Safety zone 5 mm; lockup at least 10 mm high (area 3); the lead design is chosen; order of realisation: business card, then slides, then merch, then billboard. The template page is drawn in the lead design (06.12.2026).

## Sources

- `03-logo-clearspace.md` (clearspace, print minimum).
- rj-design-system `brand/rj-icon.svg`, `tokens.css`.
- Brief EHS-2400 (size 85 × 55 mm, bleed 3 mm, variants).
- Owner decision of 06.12.2026, Linear EHS-2378 (lead design).
