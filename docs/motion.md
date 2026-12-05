# Motion

RJ. Design System, motion standard. It applies to every RJ. product: ehsanrajol.com, EOS, the Content Studio, Learning and Style.

This standard governs the interface: how a surface answers, changes and loads. The videos, cards and carousels that the Content Studio produces are content. They follow the content design system of the Content Studio and `docs/brand/09-social-media-creatives.md`, not this file.

This file is documentation only. No token, component or product changes through it. A value marked "open" is approved and not built yet.

## Purpose

Motion in RJ. explains. It answers one of three questions: Where did this come from? What changed? Is the system working? Motion that answers none of them is left out. It never decorates and it never makes a person wait.

## Rules

### Character

- Calm, precise and short. No bounce, no overshoot, no elastic curve.
- One movement per moment. Two things do not compete for the eye.
- Content is never held back. A person can read and act at once, and content stays visible without JavaScript.
- A movement can be interrupted. A click during a movement counts.
- With `prefers-reduced-motion: reduce` every change is instant. Nothing moves and loops stop.
- Motion uses tokens only. No duration, curve, distance or delay is written by hand (contract rule `RJ-TOK-001`).
- Motion does not move a control that a person is about to press.
- Only opacity and transform move. Layout properties do not animate. Blur is the one exception, see pattern S2.

### Two tiers

| Tier | Where | What motion is for |
| --- | --- | --- |
| Product | Apps: EOS, Content Studio, Learning, Style. App-like parts of the website such as dialogs. | Feedback and orientation in daily work. |
| Stage | Brand surfaces: pages and case studies of ehsanrajol.com, landing sections, presentations. | Telling a story once. |

A product surface uses product patterns only. A stage surface may use both tiers.

### Tokens

| Token | Value | State |
| --- | --- | --- |
| `duration-fast` | 120ms | Token today. |
| `duration-normal` | 200ms | Token today. |
| `duration-slow` | 320ms | Open. For large surfaces and page changes. |
| `duration-stage` | 600ms | Open. Stage tier only. The website reveal runs 650ms today. |
| `easing-out` | `cubic-bezier(.2, .65, .3, 1)` | Open. In three products today. |
| `easing-in-out` | `cubic-bezier(.65, 0, .35, 1)` | Open. |
| `distance-small` | 4px | Open. In EOS today (`rise-in`). |
| `distance-medium` | 12px | Open. |
| `distance-large` | 24px | Open. In two products today (website reveal, EOS card exit). |
| `stagger` | 50ms | Open. At most 6 steps. A group is complete within 400ms. |
| `blur` | 6px | Open. Stage tier only. |
| `wait-threshold` | 150ms | Open. Progress shows only when a wait is longer. |
| `loop-spinner` | 800ms, linear | Open. In the package today, written by hand. |
| `loop-skeleton` | 1.4s, ease-in-out | Open. In the package today, written by hand. |

Two curves for everything:

- Something enters or answers an action: `easing-out`.
- Something moves from one place on screen to another: `easing-in-out`.
- Something leaves: `easing-out`, one duration step shorter than its entry, opacity first.

### Product patterns

| # | Pattern | When | How |
| --- | --- | --- | --- |
| P1 | State feedback | Hover, press, focus, toggle. | `duration-fast`. Colour or opacity. |
| P2 | Surface enters and leaves | Dialog, menu, toast, sheet, tooltip. | Enters in `duration-normal` with a fade and a rise of `distance-small`. Leaves in `duration-fast` with a fade. |
| P3 | Item leaves or arrives | A finished card leaves a list. A new item arrives. A card changes its column. | `duration-normal`. The item slides `distance-large` and fades, the next one moves up. |
| P4 | Progress line | Navigation, saving, long AI work. | A 2px line in `accent` at the top edge of the area that works. It shows after `wait-threshold`. A wait of several seconds also names its step in words. |
| P5 | View change | One view replaces another. | The content area cross-fades in `duration-normal`, a whole page in `duration-slow`. No slide. |
| P6 | Loading placeholder | Content is still loading. | Skeleton or spinner. The loop runs only while loading. |

### Stage patterns

| # | Pattern | When | How |
| --- | --- | --- | --- |
| S1 | Staggered reveal | A group of related elements appears for the first time. | Each element fades in and rises `distance-medium`, one `stagger` after the last. Once per group. |
| S2 | Sharpen | One element comes from blurred to sharp. | `blur` to 0 with a fade, `duration-stage`. One element per page: display type or one image. |
| S3 | Count-up | A figure counts up to its value. | One figure per view, within `duration-stage`, in tabular figures. Only a real figure with a source. |
| S4 | Scroll narrative | A section stays in place while the scroll drives its progress. | 3 to 5 steps. One per page. Native scrolling stays intact: the scroll is never captured or slowed. Without browser support the content stands still and is complete. |

Limits of the stage patterns:

- S1 never runs on tables, on figures in lists, or on results that were sorted or filtered.
- S2 never runs on the main headline of the first screen, on running text, or on text over a blurred ground.
- S3 never runs on a dashboard or in a finance list. It marks one moment: after an action of the person, or at the end of a task.
- S4 never runs in an app.
- Text is never split into letters.

### Budget

- One stage pattern per view at most.
- A new use of a pattern names its reason: which of the three questions it answers.
- A view that works without a pattern stays without it.

## Assets

- Tokens: `duration.fast` and `duration.normal` in `tokens.json`. Every other token of the table: open, added after approval.
- Example page: open.
- Components: Dialog and Toast have no entry or exit today. Open, added after approval.

## Variants

| Axis | Rule |
| --- | --- |
| Ground and colour | The same motion on every ground. The progress line is `accent` on light grounds and `accent-ink` on dark grounds. |
| Topic | The same for every topic. |
| Audience | The same for every audience. |
| Format and size | The same durations on phone and desktop. A whole page uses `duration-slow`. |
| Language and direction | A sideways movement mirrors in right-to-left languages. Text is never split into letters, so Arabic and Persian keep their joined forms. |

## Do and don't

Do:

- Name the question a movement answers before it is built.
- Use the tokens of this file.
- Let content stand still and complete when the browser or the person does not want motion.

Don't:

- Do not animate figures a person reads every day.
- Do not add a second movement to a moment that already has one.
- Do not show progress for a wait shorter than `wait-threshold`.
- Do not write a duration or a curve by hand.

## Fallback

- Reduced motion: every change is instant.
- No browser support for a pattern: the content is static and complete.
- A case without a pattern in this file: no motion.

## Status

`approved`

Owner's decision of 05.12.2026: the standard is approved, with all five points of EHS-2402.

- Character calm, precise and short, with the tiers Product and Stage.
- The token values of the table.
- Sharpen (S2) and count-up (S3) run on stage surfaces only, never in an app.
- ehsanrajol.com gets one scroll narrative (S4), first in a case study.
- Order of the products: design system, EOS, Content Studio, Learning, ehsanrajol.com, Style.

In products today: the two duration tokens, the curve `easing-out`, the distances 4px and 24px, the patterns P1, P3 and P6. Everything marked "open" is approved and not built yet.

## Sources

- rj-design-system `tokens.json` (`foundation.duration`), `src/components.css` (button, switch, `rj-spin`), `src/composites.css` (`rj-pulse`), `src/contract.js` (`RJ-TOK-001`).
- rj-design-system `docs/brand/09-social-media-creatives.md`: one movement, calm, two curves for everything.
- Brand book 01.12.2026, section "Bewegung": colour change in 200ms with `cubic-bezier(.2,.65,.3,1)`, the finished card slides out in 200ms (24px, opacity 0), sections appear once on scroll, content stays visible without JavaScript, everything is static with reduced motion.
- ehsanrajol.com `dist/style.css` (`--action-duration`, `--action-easing`), `dist/interactions.js` (section reveal: 24px, 650ms), `README.md` ("Native scrolling remains intact").
- iEhsanOS `src/app/globals.css` (`rise-in` 4px, `.topic-card` exit 200ms).
- style `src/app/globals.css` (`--ease`).

Findings:

- `duration-normal` is a token, and no component of the package uses it.
- The package has no curve token. Its transitions use the browser default.
- The products write their durations and curves by hand. None of them uses the two duration tokens.
