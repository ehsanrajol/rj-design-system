# Browser quality bar

Run with `npm run test:browser` (Playwright, Chromium). `npm test` stays browser-free.
`playwright.config.mjs` starts `browser/serve.mjs`, a dependency-free static server for the repo root. It answers 404 for any path outside the root. Every `examples/**/*.html` page is discovered from the file system.

## Criteria

| Area | Criterion | Spec |
| --- | --- | --- |
| Accessibility | axe-core with tags wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa reports 0 violations per page and theme | `a11y.spec.mjs` |
| Keyboard | Tab order reaches every interactive element | `keyboard.spec.mjs` |
| Keyboard | Focus is visible on every focused element | `keyboard.spec.mjs` |
| Keyboard | Escape closes overlays | `keyboard.spec.mjs` |
| Keyboard | No focus trap outside open modals | `keyboard.spec.mjs` |
| Responsive | No horizontal scroll and no clipped text at 320, 768, 1024 and 1440 px | `responsive.spec.mjs` |
| Targets | Interactive elements are at least 24x24 CSS px (WCAG 2.2 SC 2.5.8) | `responsive.spec.mjs` |
| Contrast | Text contrast from computed styles: 4.5:1, large text 3:1 | `responsive.spec.mjs` |
| Themes | light and dark are both checked; they must differ | `a11y.spec.mjs`, `responsive.spec.mjs`, `visual.spec.mjs` |
| Motion | `prefers-reduced-motion: reduce` is emulated for all runs | `playwright.config.mjs` |
| Visual | `toHaveScreenshot` per page, theme and width | `visual.spec.mjs` |

Negative cases: `browser/fixtures/seeded-violation.html` must trigger `button-name`; `browser/fixtures/small-target.html` must be flagged by the target size check. Neither lives in `examples/`.

## Visual baselines

Status: **open**. No baselines exist yet. They are created by the first real browser run (`npx playwright test visual --update-snapshots`) and must be reviewed and committed. Until then the visual tests fail on missing baselines and are never counted as passed.

## Runs

| Date | Page | Result |
| --- | --- | --- |
| 05.12.2026 | `examples/brand/identity.html` | 20 of 20 pass in `a11y`, `keyboard` and `responsive` (Chromium build 1243, light and dark, 320 to 1440 px). Visual baselines: open, as for every page. |
| 05.12.2026 | `examples/brand/imagery-and-patterns.html` | 20 of 20 pass in `a11y`, `keyboard` and `responsive` (Chromium build 1243, light and dark, 320 to 1440 px). Visual baselines: open, as for every page. |
| 05.12.2026 | `examples/brand/social.html` | 20 of 20 pass in `a11y`, `keyboard` and `responsive` (Chromium build 1243, light and dark, 320 to 1440 px). Visual baselines: open, as for every page. |
| 05.12.2026 | `examples/brand/business-card.html` | 20 of 20 pass in `a11y`, `keyboard` and `responsive` (Chromium build 1243, light and dark, 320 to 1440 px). Visual baselines: open, as for every page. |
| 05.12.2026 | `examples/brand/billboard.html` | 20 of 20 pass in `a11y`, `keyboard` and `responsive` (Chromium build 1243, light and dark, 320 to 1440 px). Visual baselines: open, as for every page. |
| 05.12.2026 | `examples/brand/merch.html` | 20 of 20 pass in `a11y`, `keyboard` and `responsive` (Chromium build 1243, light and dark, 320 to 1440 px). Visual baselines: open, as for every page. |
| 05.12.2026 | `examples/brand/conference.html` | 20 of 20 pass in `a11y`, `keyboard` and `responsive` (Chromium build 1243, light and dark, 320 to 1440 px). Visual baselines: open, as for every page. |
| 05.12.2026 | `examples/brand/mockups.html` | 20 of 20 pass in `a11y`, `keyboard` and `responsive` (Chromium build 1243, light and dark, 320 to 1440 px). Visual baselines: open, as for every page. |

## Findings

Status: **open**. The first real browser run has not happened; findings in `examples/**` are fixed in the PR that records them.
