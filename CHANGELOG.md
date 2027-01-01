# Changelog

## Unreleased

- Design rules of the owner (01.01.2027): new foundation tokens `grid-columns-sm/md/lg` (4, 8, 12) and `grid-gap-sm/md/lg` (16, 16, 24 px). New contract rules `RJ-PAT-004` (viewport steps 768, 1024, 1440; works from 320 on), `RJ-PAT-005` (column grid, text left-aligned) and `RJ-PAT-006` (one main title, at most one primary button per view).
- Checker: new `checkScale(css)` reports hard-coded spacing and type sizes (`RJ-TOK-001`) and other viewport steps (`RJ-PAT-004`); new `checkHierarchy(html)` reports `RJ-PAT-006`. `checkTokens` is unchanged, so an app turns the new checks on itself.
- `docs/quality-bar.md` lists the twelve design rules and how each one is checked.
- Additive: no token, export or class name changes.

## 2.4.0

- AppShell: collapsible sidebar. With `collapsible: true` the sidebar gets a toggle (a `button` with `aria-expanded`, `aria-controls="rj-shell-sidebar"` and the name "Collapse navigation" or "Expand navigation"). Collapsed, the sidebar is a rail of 64 px (`--rj-shell-rail-width`) with icons, logo tiles and the monogram; the labels stay in the accessibility tree, items without an icon show their first letter. `.rj-shell-content` follows the width.
- The state survives `update()`; with `storageKey` it is kept in `localStorage` across pages (a stored choice wins over `collapsed`). Blocked storage keeps it in memory. New handle members `collapsed` and `setCollapsed(bool)`, callback `onCollapsedChange`.
- The width moves in `duration-normal` with `easing-out`, without motion under `prefers-reduced-motion: reduce`. Only tokens, so light and dark follow `data-theme`. Below 1024 px nothing changes.
- Additive: without `collapsible` the shell renders as before, apart from a wrapper `.rj-shell__head` around the brand.

## 2.3.0

- Brand standard, additions of the owner on 07.12.2026 (website review EHS-2511, follow-up EHS-2521). `brand/standard.json` is version 1.2.0.
- Area 5: the website table holds the website values. `display-xl`, `display-l` and `heading-xl` reach 130, 110 and 95 px, `lead` 25 px, about 25 % above the role tokens; small screens keep the token minimum. New key `website` per role in `typeRoles`.
- Area 6: the pair `text-tertiary` on `surface` is allowed (6.01 dark, 5.53 light).
- Additive: no token, export or class name changes.

## 2.2.0

- The brand standard ships in the package: `brand/standard.json` (version 1.1.0, all 15 areas approved by the owner on 06.12.2026), the lockups `brand/rj-lockup-ink.svg` and `brand/rj-lockup-white.svg` (brand period 0.13) and the app icons RJ., ST., OS., LR. and SY. in Jost 500. Import as `@ehsanrajol/rj-design-system/brand/<file>`.
- `patterns.js`: the stressed period is twice the size of the grey periods and sits on a grid point.
- Example pages for the business card and the conference display are drawn in the approved lead design.
- Additive: no existing export, token or class name changes. 2.1.0 on npm did not contain `brand/`.

## 2.1.0

- Motion standard (`docs/motion.md`, approved 05.12.2026): new foundation tokens `duration-slow`, `duration-stage`, `easing-out`, `easing-in-out`, `distance-small`, `distance-medium`, `distance-large`, `stagger`, `blur`, `wait-threshold`, `loop-spinner` and `loop-skeleton`. Additive: no existing token changes.
- Dialog and Toast follow pattern P2: they enter in `duration-normal` with a fade and a rise of `distance-small`, and leave in `duration-fast` with a fade. With `prefers-reduced-motion: reduce` they appear and disappear in one step. `close()` still hides the element at once for tests and reduced motion; the element is removed after the leave animation otherwise.
- Spinner and skeleton use the loop tokens. Every transition of the package uses a duration token and `easing-out`.
- Checker: `checkTokens` now reports `RJ-TOK-001` for a duration, a curve, a distance (in `@keyframes`) or a delay of motion that is written by hand.
- Example page `examples/motion/index.html` shows P1 to P6 and S1 to S4. The browser tests run it with reduced motion and, in the extra project `chromium-motion`, with motion.

## 2.0.0 (unreleased)

- English-only public names. No public name changes in this release: every export, CSS class, custom property, data attribute and option name is `unchanged`. See [docs/migration-2.0.md](docs/migration-2.0.md) for the full old → new table and before/after examples for React, Vanilla and static HTML.
- Brand standard areas 7 and 8 (`proposed`): `patterns.js` with the deterministic SVG generator of the period pattern (`patternSvg`), the imagery and pattern rules in `docs/brand/07` and `08`, and the example page `examples/brand/imagery-and-patterns.html`. Additive: no existing name changes.
- Machine readable brand standard (EHS-2456): `brand/standard.json` with colours, fonts, type roles, assets and one status per variant. Only the LinkedIn cover is `approved`. Additive: no existing name changes.
- Brand standard areas 9 to 15 (`proposed`): the example pages `social.html`, `business-card.html`, `billboard.html`, `merch.html`, `conference.html` and `mockups.html` are redrawn on fixed brand grounds with the shared stylesheet `examples/brand/applications.css`. The mockup scenes frame single pieces of the template pages. Additive: no existing name changes.
- Entscheidung von EOS: the version in `package.json` stays `1.6.1` until the release is published (offen).

## 1.6.1

- Latest published version on npm.
