# Changelog

## 2.1.0 (unreleased)

- Motion standard (`docs/motion.md`, approved 05.12.2026): new foundation tokens `duration-slow`, `duration-stage`, `easing-out`, `easing-in-out`, `distance-small`, `distance-medium`, `distance-large`, `stagger`, `blur`, `wait-threshold`, `loop-spinner` and `loop-skeleton`. Additive: no existing token changes.
- Dialog and Toast follow pattern P2: they enter in `duration-normal` with a fade and a rise of `distance-small`, and leave in `duration-fast` with a fade. With `prefers-reduced-motion: reduce` they appear and disappear in one step. `close()` still hides the element at once for tests and reduced motion; the element is removed after the leave animation otherwise.
- Spinner and skeleton use the loop tokens. Every transition of the package uses a duration token and `easing-out`.
- Checker: `checkTokens` now reports `RJ-TOK-001` for a duration, a curve, a distance (in `@keyframes`) or a delay of motion that is written by hand.
- Example page `examples/motion/index.html` shows P1 to P6 and S1 to S4. The browser tests run it with reduced motion and, in the extra project `chromium-motion`, with motion.
- Entscheidung von EOS: the version in `package.json` is raised to the next minor version, `2.1.0`; the release follows the existing path in the README and the 2FA approval stays with the owner (offen).

## 2.0.0 (unreleased)

- English-only public names. No public name changes in this release: every export, CSS class, custom property, data attribute and option name is `unchanged`. See [docs/migration-2.0.md](docs/migration-2.0.md) for the full old → new table and before/after examples for React, Vanilla and static HTML.
- Brand standard areas 7 and 8 (`proposed`): `patterns.js` with the deterministic SVG generator of the period pattern (`patternSvg`), the imagery and pattern rules in `docs/brand/07` and `08`, and the example page `examples/brand/imagery-and-patterns.html`. Additive: no existing name changes.
- Machine readable brand standard (EHS-2456): `brand/standard.json` with colours, fonts, type roles, assets and one status per variant. Only the LinkedIn cover is `approved`. Additive: no existing name changes.
- Brand standard areas 9 to 15 (`proposed`): the example pages `social.html`, `business-card.html`, `billboard.html`, `merch.html`, `conference.html` and `mockups.html` are redrawn on fixed brand grounds with the shared stylesheet `examples/brand/applications.css`. The mockup scenes frame single pieces of the template pages. Additive: no existing name changes.
- Entscheidung von EOS: the version in `package.json` stays `1.6.1` until the release is published (offen).

## 1.6.1

- Latest published version on npm.
