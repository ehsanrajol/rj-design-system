# 15 Conference Display

RJ. Brand Standard, area 15 of 15. Overview: [README](README.md).

## Purpose

The conference display carries the brand on slides, a roll-up and the stage screen.

## Rules

- Four templates in `examples/brand/conference.html`: title slide, section slide, roll-up and stage screen.
- Slides and stage screen: 16:9 formats. Title slide and section slide 1920 × 1080 px. Stage screen 16:9 as well. Entscheidung von EOS: 1920 × 1080 is the smallest safe proposal.
- Title slide: tag, title, speaker line bottom left, lockup bottom right. Section slide: number and section title on the accent. Stage screen: lockup and talk title only.
- Roll-up: portrait, ratio 1 : 2.35 as a stand-in. Real size: `open`. The lockup stands at eye level in the upper part; the lower 18 % stay free.
- Every template shows the lockup with the clearspace of area 3 (2 P on every side). The value is taken from `03-logo-clearspace.md` and depends on it.
- Type sizes scale with the height of the template. Slide text stays short; the title is the largest element.
- Allowed colours: light, dark and accent grounds from the tokens. Ink lockup on light, white lockup on dark and accent.
- Print colour values (CMYK, Pantone) for the roll-up: `open`.
- Order of realisation of areas 12 to 15: `open`. This is the owner's decision.
- Nothing is printed or ordered by this area.

## Assets

- Template page: `examples/brand/conference.html`.
- The page uses `brand/rj-lockup-ink.svg` and `brand/rj-lockup-white.svg` unchanged.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Light, dark and accent. Ink or white lockup as in the rules. |
| Topic | `open` |
| Audience | `open` |
| Format and size | 16:9 for the title slide, the section slide and the stage screen. Roll-up: ratio stand-in, real size `open`. |
| Language and direction | `open`. The templates are left to right. |

## Do and don't

Do:

- Keep one title per slide.
- Keep the clearspace around the lockup.

Don't:

- Do not use a format other than 16:9 for a slide.
- Do not put long text on the stage screen.

## Fallback

A slide without a decided ground uses the dark ground. A format not listed here is not produced until the owner decides.

## Status

`proposed`

The templates are written down and wait for the owner's approval. Entscheidung von EOS: `proposed`, not `defined, not produced`, because no real need is documented. Open: the order of realisation, the roll-up size, CMYK and Pantone values.

## Sources

- `03-logo-clearspace.md` (clearspace).
- rj-design-system `brand/rj-lockup-ink.svg`, `brand/rj-lockup-white.svg`, `tokens.css`.
- Brief EHS-2400 (title and section slide 16:9, roll-up, stage screen).
