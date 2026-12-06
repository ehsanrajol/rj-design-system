# 05 Typeface Hierarchy

RJ. Brand Standard, area 5 of 15. Overview: [README](README.md).

## Purpose

The hierarchy gives every text role one size and one weight, so that large type carries the design.

## Rules

- Brand book scale, one scale for everything, with nine roles: `display-xl`, `display-l`, `heading-xl`, `heading-l`, `heading-m`, `lead`, `body` (17 px), `small` (14 px), `label` (12 px). One size per role, no sizes in between.
- Role tokens (new, additive, in `tokens.json`, groups `foundation.type-size`, `type-leading`, `type-weight`, `type-tracking`; in `tokens.css` as `--type-size-<role>`, `--type-leading-<role>`, `--type-weight-<role>`, `--type-tracking-<role>`). The values of `body`, `small` and `label` come from the brand book. The values of `display-xl` to `lead` (104, 88, 76, 64 and 52 px, `lead` 20 px) were proposed here and confirmed by the owner on 06.12.2026.
- Large steps scale in code with `clamp()`; the brand book names the maximum. Decision by EOS: the five social headline steps (104, 88, 76, 64, 52 px) are the maximum of `display-xl` to `heading-m`; the minimum is the one in the tables below, confirmed with them on 06.12.2026.
- Package scale (`foundation.font-size`): `xs` 12 px, `sm` 13 px, `md` 16 px, `lg` 18 px, `xl` 24 px. Line heights: `tight` 1.2, `normal` 1.5.
- Finding (resolved 06.12.2026): the two scales differ (`body` 17 px and `md` 16 px, `small` 14 px and `sm` 13 px). The owner decided that both apply: `body` 17 px and `small` 14 px are reading text (website), `md` 16 px and `sm` 13 px are interface text in apps. No token is renamed or changed.
- Weights by role: 400 for text, labels and actions; 500 for headlines with −0.035em. Labels are uppercase with +0.08em in the muted colour.
- Introductions are set in `lead`, at most 580 px wide.
- Headlines are short sentences that end with a period.
- Content images (1080 × 1350): headline in five steps of 104, 88, 76, 64 and 52 px by length (up to 40, 70 and 100 characters, and above). Sub text 44 px, note 26 px, large number 220 px, tag 26 px uppercase in weight 500.

### Website

Rule: the role tokens as they are; `display-xl` to `heading-m` scale with `clamp()` between the viewport widths.
Fallback: if `clamp()` is not understood, the browser keeps the size of the parent; `body` stays 17 px.

| Role | Size | Line height | Weight | Tracking |
| --- | --- | --- | --- | --- |
| `display-xl` | `clamp(44px, 8vw, 104px)` | 1.1 | 500 | −0.035em |
| `display-l` | `clamp(40px, 6.5vw, 88px)` | 1.1 | 500 | −0.035em |
| `heading-xl` | `clamp(36px, 5.5vw, 76px)` | 1.2 | 500 | −0.035em |
| `heading-l` | `clamp(32px, 4.5vw, 64px)` | 1.2 | 500 | −0.035em |
| `heading-m` | `clamp(28px, 3.5vw, 52px)` | 1.2 | 500 | −0.035em |
| `lead` | 20 px | 1.5 | 400 | 0em |
| `body` | 17 px | 1.5 | 400 | 0em |
| `small` | 14 px | 1.5 | 400 | 0em |
| `label` | 12 px, uppercase | 1.2 | 400 | +0.08em |

### Apps

Rule: the same role tokens as the website for reading text. Interface text in components uses the package scale (`xs` to `xl`): `md` 16 px for text, `sm` 13 px for small text (owner, 06.12.2026).
Fallback: a size that is not set falls back to `body`.

| Role | Size | Line height | Weight | Tracking |
| --- | --- | --- | --- | --- |
| `display-xl` | `--type-size-display-xl` | 1.1 | 500 | −0.035em |
| `display-l` | `--type-size-display-l` | 1.1 | 500 | −0.035em |
| `heading-xl` | `--type-size-heading-xl` | 1.2 | 500 | −0.035em |
| `heading-l` | `--type-size-heading-l` | 1.2 | 500 | −0.035em |
| `heading-m` | `--type-size-heading-m` | 1.2 | 500 | −0.035em |
| `lead` | 20 px | 1.5 | 400 | 0em |
| `body` | 17 px | 1.5 | 400 | 0em |
| `small` | 14 px | 1.5 | 400 | 0em |
| `label` | 12 px, uppercase | 1.2 | 400 | +0.08em |

### Social

Rule: content images use fixed steps, no `clamp()`. Headlines step down by length, never up. Decision by EOS: the roles map to the content-studio sizes as listed; line height and tracking follow the tokens. Finding: the tag is weight 500 in content-studio, `label` is 400. Code wins: 500 here.
Fallback: a headline that does not fit at 52 px is shortened, not set smaller.

| Role | Size | Line height | Weight | Tracking |
| --- | --- | --- | --- | --- |
| `display-xl` | 104 px | 1.1 | 500 | −0.035em |
| `display-l` | 88 px | 1.1 | 500 | −0.035em |
| `heading-xl` | 76 px | 1.2 | 500 | −0.035em |
| `heading-l` | 64 px | 1.2 | 500 | −0.035em |
| `heading-m` | 52 px | 1.2 | 500 | −0.035em |
| `lead` | 44 px (sub text) | 1.5 | 400 | 0em |
| `body` | not set | 1.5 | 400 | 0em |
| `small` | 26 px (note) | 1.5 | 400 | 0em |
| `label` | 26 px (tag), uppercase | 1.2 | 500 | +0.08em |

### Print

Rule: sizes in pt, typeface Jost. Text (`body`) 10 pt and `small` 8 pt, decided by the owner on 06.12.2026. The other sizes of a print piece ("by area") are set by its own area (12 to 15). Line height, weight and tracking follow the tokens.
Fallback: a role without a print size here is not used in print until the owner decides.

| Role | Size | Line height | Weight | Tracking |
| --- | --- | --- | --- | --- |
| `display-xl` | by area | 1.1 | 500 | −0.035em |
| `display-l` | by area | 1.1 | 500 | −0.035em |
| `heading-xl` | by area | 1.2 | 500 | −0.035em |
| `heading-l` | by area | 1.2 | 500 | −0.035em |
| `heading-m` | by area | 1.2 | 500 | −0.035em |
| `lead` | by area | 1.5 | 400 | 0em |
| `body` | 10 pt | 1.5 | 400 | 0em |
| `small` | 8 pt | 1.5 | 400 | 0em |
| `label` | by area, uppercase | 1.2 | 400 | +0.08em |

## Assets

- Tokens `--font-size-xs` to `--font-size-xl` and `--line-height-tight`, `--line-height-normal` in `tokens.css`.
- Role tokens `--type-size-*`, `--type-leading-*`, `--type-weight-*`, `--type-tracking-*` in `tokens.css`.
- Example page `examples/brand/type-and-colour.html`.
- `TEXT` in content-studio `studio/public/content-system.js`.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | Muted type on the accent is 70 % of the type colour. `title-muted-dark` only for display titles from 72 px on the dark ground. |
| Topic | One hierarchy for every topic. |
| Audience | One hierarchy for every audience. |
| Format and size | Website: brand book scale with `clamp()`. Apps: role tokens for reading text, package scale for interface text. Content images: headline steps as listed. Print: 10 pt text, 8 pt small. |
| Language and direction | Arabic and Persian without tracking, line height 1.8. |

## Do and don't

Do:

- Pick one role per text.
- Let long headlines step down, never up.

Don't:

- No size between two steps.
- No bold in running text.

## Fallback

Each medium names its fallback under Rules. A case not listed here is not produced until the owner decides.

## Status

`approved`

Approved by the owner on 06.12.2026 in the decision sheet (artifact "RJ. Brand Entscheidungen"). The values of `display-xl` to `lead` are confirmed (104, 88, 76, 64, 52 px, `lead` 20 px); both scales apply, `body` 17 px and `small` 14 px for reading, `md` 16 px and `sm` 13 px for interface text; print uses 10 pt text and 8 pt small.

## Sources

- brand book 01.12.2026: sections "Typografie", "Inhalt und Ton".
- rj-design-system `tokens.json` (`foundation.font-size`, `foundation.line-height`).
- content-studio `visuals.md` (section "Grundraster"), `studio/public/content-system.js`.
