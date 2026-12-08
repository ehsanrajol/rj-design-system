# RJ. Design System

Brand tokens and typeface for EOS, ehsanrajol.com, Content Studio and Style.
One source (`tokens.json`); `tokens.css` is generated from it.

Version 2.0.0 is the English-only package. No public name changed: see `docs/migration-2.0.md` for the rename table and the upgrade steps.

## Installation

```bash
npm install @ehsanrajol/rj-design-system
```

## Usage

CSS (no React, no build tool):

```css
@import "@ehsanrajol/rj-design-system/fonts.css";
@import "@ehsanrajol/rj-design-system/tokens.css";

body { background: var(--bg); color: var(--text); font-family: var(--font-sans); }
```

JSON (for example for charts or tests):

```js
import tokens from "@ehsanrajol/rj-design-system/tokens.json" with { type: "json" };
```

| Export | Content |
|---|---|
| `./tokens.css` | Variables. Dark is the default, `data-theme="light"` switches to light, `data-theme="system"` follows the device. |
| `./tokens.json` | The same values as JSON |
| `./fonts.css` | `@font-face` for Jost (400 text, 500 headlines) |
| `./fonts/*` | Jost as WOFF2 with licence (SIL OFL 1.1) |

Rules: brand blue `#192BC2` for surfaces (`--accent`), blue type and borders
through `--accent-ink`. No radii (`--radius: 0`), no gradients, shadows only
on dialogs.

## AppShell (since 1.1.0, following the RJ navigation standard since 1.2.0)

Name: RJ. AppShell (`@ehsanrajol/rj-design-system`). Contract: `docs/rj-app-navigation.md`.

```js
import { createAppShell } from "@ehsanrajol/rj-design-system/app-shell.js";
import "@ehsanrajol/rj-design-system/app-shell.css";

const shell = createAppShell(
  {
    app: "st", // os, st, sy, lr: app name in the brand, current app in the switcher
    homeHref: "/",
    items: [{ key: "home", label: "Home", href: "/", tab: true }],
    active: "home",
    navigate: (item, event) => {},
    accountHref: "https://os.ehsanrajol.com/login",
    settingsHref: false, // without a settings page there is no entry
    signOutForm: { action: "https://os.ehsanrajol.com/auth/logout", fields: { next: location.origin } },
  },
  { container: document.getElementById("shell") },
);
shell.update({ active: "home" }); // changes fields without mounting again
```

Configuration fields since 1.2.0 (every 1.1 config stays valid):

| Field | Meaning |
|---|---|
| `items` | Main entries `{ key, label, href, icon?, disabled?, tab? }`. Since 1.6.0 `icon` is a name from `icons.js` (for example `board`); an SVG path stays valid. Account, settings, sign out and More carry fixed icons. `tab: true` picks the tabs below 1024 px, otherwise the first four. |
| `groups` | Instead of `items`: named groups `{ key, label, hint?, items }` (for example Studio: business and private). |
| `active` | Key of the current entry; unknown: nothing is active. |
| `app`, `homeHref` | The brand "RJ. \| Studio" as a link to the start page; the app is marked with `aria-current` in the switcher. |
| `navigate` | `(item, event)`; without the function the links follow their `href`. |
| `onAccount`, `accountHref` | "Account" as a button or a link; without both the entry is left out. |
| `settingsHref` | Default `/settings`; `false` leaves out "Settings". |
| `onSignOut`, `signOutForm` | Sign out as a function or as a `POST` form (`{ action, fields }`). One of the two is required. |
| `focusMode` | Brand only, no navigation (Learning in focus mode). |
| `collapsible`, `collapsed`, `storageKey`, `onCollapsedChange` | Since 2.4.0: the sidebar (from 1024 px) gets a toggle and folds to a rail of 64 px. `collapsed` is the start state, `storageKey` keeps the choice in `localStorage` across pages and wins over `collapsed`, `onCollapsedChange(collapsed)` reports each change. The handle has `collapsed` and `setCollapsed(bool)`. The tab bar below 1024 px does not change. |

Return value: `{ element, model, update(config), destroy() }`. Below 1024 px the remaining entries, the switcher, account,
settings and sign out sit under "More" (closes with Escape and a click outside).

React (react is an optional peerDependency, React 18 or 19 since 1.1.1): `createAppShellComponent(React)` from `@ehsanrajol/rj-design-system/react`
returns the component `<AppShell config={...} />`.

Since 1.1.1 there is also `mount(target, config)` from `app-shell.js` (shows mount errors in the target, see `docs/app-shell.md`).

The four app targets (EOS, Studio, Style, Learning) are fixed.

### Test contract

- Brand: link "RJ. <app name>" to `homeHref`.
- From 1024 px: `navigation` "Main navigation", 240 px wide. Order: brand, main entries (one `group` per entry of `groups`), app switcher, "Account", "Settings", button "Sign out".
- Switcher: `list` "Apps" with four links (EOS, Studio, Style, Learning); the own app carries `aria-current="page"`.
- Below 1024 px: bar on top with the brand, `navigation` "Tabs" with the `tab: true` entries (at most 5) and button "More" (`aria-expanded`); the rest appears only after the click.
- Both bars are always in the DOM, the CSS hides one.
- React adapter: builds only in the browser and again for every new `config` object; keep `config` stable with `useMemo`.

## Foundations and building blocks (since 1.3.0)

Foundations live in `tokens.json` (`foundation`) and appear in `tokens.css` as theme-independent variables:
`--space-1…7` (4, 8, 12, 16, 24, 32, 48 px), `--font-size-xs…xl` (12, 13, 16, 18, 24 px), `--line-height-tight|normal`,
`--breakpoint-xs…xl` (320, 390, 768, 1024, 1440 px; write the number in `@media`, variables do not apply there),
`--focus-ring`, `--focus-offset`, `--duration-fast|normal`, `--z-sticky|tabs|dropdown|overlay|tooltip`, `--target-min` (44 px).
Font weights stay `--font-weight-text` (400) and `--font-weight-headline` (500).

```js
import "@ehsanrajol/rj-design-system/components.css";
import { createButton, createField } from "@ehsanrajol/rj-design-system/components.js";
import { createIcon, ICONS } from "@ehsanrajol/rj-design-system/icons.js";

const save = createButton({ label: "Save", variant: "primary", onClick: () => {} }, { document });
container.append(save.element); // save.setLoading(true), save.setDisabled(true), save.destroy()
```

Every factory from `components.js` takes `(config, { document })`, throws a `TypeError` for an invalid config ("RJ Button: config.label …")
and returns `{ element, destroy() }` plus state methods. All blocks use tokens only (light and dark), radius 0, click target 44 px.

| Block | Import (`@ehsanrajol/rj-design-system/…`) | Interface |
|---|---|---|
| Button | `components.js` → `createButton` | `{ label, variant: primary\|secondary\|quiet\|danger, size: sm\|md\|lg, type, loading, disabled, onClick }`; `setLoading(bool)` (sets `aria-busy`), `setDisabled(bool)` |
| IconButton | `createIconButton` | `{ label (required, screen reader name), icon, variant, size, disabled, onClick }` |
| Link | `createLink` | `{ label, href, external }` (external: `target="_blank"`, `rel`, hint for screen readers) |
| Input, textarea, select | `createField` | `{ id, label, kind: input\|textarea\|select, type, name, value, help, error, placeholder, required, disabled, options (select), onInput }`; `setError(text\|null)`, `control` |
| Checkbox, radio | `createChoice` | `{ id, label, kind: checkbox\|radio, name (required for radio), value, checked, help, error, disabled, onChange }`; `setError`, `control`. Radios belong in a `fieldset` with a `legend`. |
| Switch | `createSwitch` | `{ label, checked, disabled, onChange(on, event) }`; `setChecked(bool)`; `role="switch"` |
| Badge | `createBadge` | `{ label, tone: neutral\|success\|warning\|error\|info }` |
| Status | `createStatus` | `{ label, tone: success\|warning\|error\|info }` (marker plus text) |
| Avatar | `createAvatar` | `{ name (required), src }` (without `src`: initials) |
| Divider | `createDivider` | `{ orientation: horizontal\|vertical }` |
| Spinner | `createSpinner` | `{ label }` (without a label it is decorative) |
| Tooltip | `createTooltip` | `{ id, text, target (element) }`; `show()`, `hide()`; focus, hover, Escape |
| Icons | `icons.js` → `createIcon(name, { size, className })`, `iconSvg(name, { size, className })`, `ICONS`, `ICON_NAMES`, `isIcon` | since 1.6.0 the whole RJ. icon set (over 80 icons, 24 viewBox, stroke 1.5, square), see `docs/icons.md` |
| Style | `components.css` | Classes `rj-btn`, `rj-field`, `rj-choice`, `rj-switch`, `rj-badge`, `rj-status`, `rj-avatar`, `rj-divider`, `rj-spinner`, `rj-tooltip`, `rj-link`, `rj-icon` |

React: `createComponents(React)` from `@ehsanrajol/rj-design-system/react` returns `{ Button, IconButton, Link, Field, Choice, Switch, Badge,
Status, Avatar, Divider, Spinner, Tooltip }`. Props are the config of the block plus `className` and `document`. A block is rebuilt when
props change, except for functions (`onClick`, `onInput` …): `value` and `checked` are start values, changing them rebuilds the
block.

Example with all states: `examples/components/index.html` (theme through `?theme=light|dark|system`); `examples/components/overview.html`
shows light and dark side by side at 390 and 1440 px.

Open (owner): comparison with `docs/rj-design-system-inventur.md` (iEhsanOS), which was not readable here. Values and icons come from
`src/app-shell.css` and the blocks themselves; there is no info colour token, info uses `--accent-ink`. The 2FA approval of 1.3.0 is
a separate step.

## Composite blocks and validation (since 1.4.0)

Blocks built from the basic blocks (1.3.0); all earlier exports stay unchanged. Same rules: tokens only, radius 0, light and
dark, 44 px click target, `TypeError` for an invalid config, `{ element, destroy(), … }`.

```js
import "@ehsanrajol/rj-design-system/components.css";
import "@ehsanrajol/rj-design-system/composites.css";
import { createField } from "@ehsanrajol/rj-design-system/components.js";
import { createForm, createDialog, rules } from "@ehsanrajol/rj-design-system/composites.js";

const mail = createField({ id: "mail", label: "Email", type: "email" }, { document });
const form = createForm({
  fields: [{ name: "mail", field: mail, required: true, rules: [rules.email()] }],
  submitLabel: "Send",
  onSubmit: (values) => {}, // only for valid fields
}, { document });
```

| Block | Import (`…/composites.js`) | Interface |
|---|---|---|
| Required mark | `createRequiredMark` | `{}`; " *" visible, "(required)" for screen readers |
| Field group | `createFieldGroup` | `{ id, legend, fields, help, required }` (`fieldset` with `legend`, for example for radios) |
| Error summary | `createErrorSummary` | `{ title }`; `show([{ control, label, message }])`, `hide()`; `role="alert"`, links jump to the field |
| Form | `createForm` | `{ id, fields: [{ name, field, rules, required, label }], submitLabel, summaryTitle, onSubmit(values, event) }`; `validate()`, `values()`. Error on the field (`aria-invalid`, `aria-describedby`), summary, focus on the first invalid field, `aria-required` and required mark for `required` |
| Dialog | `createDialog` | `{ id, title, content (text\|element), actions (elements), role: dialog\|alertdialog, closeLabel, initialFocus, open, onClose }`; `open()`, `close()`, `isOpen`. Modal, focus trap, Escape, click on the backdrop, focus returns |
| Confirm dialog | `createConfirmDialog` | `{ id, title, message, tone: primary\|danger, confirmLabel, cancelLabel, onConfirm, onCancel }`; `alertdialog`, with `danger` the focus lands on "Cancel" first |
| Toast | `createToast` | `{ tone: success\|warning\|error\|info, message, title, duration (ms, 0 = stays), dismissLabel, onClose }`; success and info `role="status"` and gone after 6000 ms, warning and error `role="alert"` and stay until closed; hover and focus pause |
| Toaster | `createToaster` | `{ label }`; `show(toastConfig)`, `clear()`; named region for toasts |
| Inline message | `createInlineMessage` | `{ tone, message, title }`; roles as for the toast |
| Table | `createTable` | `{ caption, columns: [{ key, label, sortable, format }], rows, emptyText, sort: { key, direction }, onSort }`; `setRows`, `sortBy(key, direction)`, `getSort()`. `aria-sort`, empty state, below 768 px every row as a card |
| Card | `createCard` | `{ title, level 2–6, content, footer }` |
| Tabs | `createTabs` | `{ id, label, tabs: [{ key, label, panel }], active, onChange }`; `select(key)`, `getActive()`; arrows, Home, End |
| Menu | `createMenu` | `{ id, label, variant, items: [{ key, label, disabled, onSelect }] }`; `open()`, `close()`; arrows, Home, End, Escape, Tab |
| Loading state | `createSkeleton` | `{ lines 1–12, label }` |
| Empty state | `createEmptyState` | `{ title, text, action (element) }` |
| Error state | `createErrorState` | `{ title, text, retryLabel, onRetry }`; `role="alert"` |
| Style | `composites.css` | Classes `rj-form`, `rj-group`, `rj-summary`, `rj-dialog`, `rj-overlay`, `rj-message`, `rj-toast`, `rj-table`, `rj-card`, `rj-tabs`, `rj-menu`, `rj-skeleton`, `rj-state` (requires `components.css`) |

Motion of Dialog and Toast (since 2.1.0, pattern P2 of `docs/motion.md`): they enter in `duration-normal` with a fade and a rise of
`distance-small`, and leave in `duration-fast` with a fade. `close()` changes the state at once; the element is hidden (Dialog) or
removed (Toast) when the leave animation ends. With `prefers-reduced-motion: reduce` they appear and disappear in one step. The tokens
are in `tokens.css`; the example page is `examples/motion/index.html`.

Validation rules (`…/validation.js`) are pure functions: value in, `null` (valid) or a message out. Empty values are valid for every rule
except the required rule. Domain rules and server checks stay in the respective app.

| Function | Rule | Factory for forms |
|---|---|---|
| `validateRequired(value)` | not empty (also not only spaces, `false` or an empty list) | `rules.required()` |
| `validateLength(value, { min, max })` | length in characters (code points) | `rules.length(options)` |
| `validateEmail(value)` | simple address shape, at most 254 characters | `rules.email()` |
| `validateNumber(value, { min, max, integer })` | dot or comma as decimal separator, no thousands separators | `rules.number(options)` |
| `validateDate(value, { min, max })` | `YYYY-MM-DD` or `DD.MM.YYYY`, a real calendar date | `rules.date(options)` |

Also `validate(value, [rules])` (first message), `isEmpty`, `parseNumber`, `parseDate`.

React: `createComposites(React)` from `@ehsanrajol/rj-design-system/react` returns `{ RequiredMark, FieldGroup, ErrorSummary, Form, Dialog,
ConfirmDialog, Toast, Toaster, InlineMessage, Table, Card, Tabs, Menu, Skeleton, EmptyState, ErrorState }` following the pattern of
`createComponents` (config as props plus `className`, `document`; functions do not trigger a rebuild).

Example with all states: `examples/composites/index.html` (`?theme=light|dark|system`); `examples/composites/overview.html` shows light and dark
at 390, 768 and 1440 px. Version 1.4.0 is prepared; the 2FA approval is a separate step for Ehsan.

## Page layout (since 1.5.0)

Patterns for pages of internal apps, built from the blocks of 1.3.0 and 1.4.0; all earlier exports stay unchanged. Same rules: tokens only,
radius through `var(--radius)` (0), light and dark, `TypeError` for an invalid config, `{ element, destroy(), … }`. Auth, permissions and saving stay
in the apps: the menu and the toggle only call the callbacks they are given and set no `data-theme`. The public navigation of ehsanrajol.com
stays an exception (EHS-1815).

```js
import "@ehsanrajol/rj-design-system/components.css";
import "@ehsanrajol/rj-design-system/composites.css";
import "@ehsanrajol/rj-design-system/layout.css";
import { createPage, createFooter } from "@ehsanrajol/rj-design-system/layout.js";

const footer = createFooter({ version: "1.5.0", imprintHref: "/imprint", privacyHref: "/privacy" }, { document });
const page = createPage({ title: "Overview", width: "lg", content: "…", footer: footer.element }, { document });
```

| Pattern | Import (`…/layout.js`) | Interface |
|---|---|---|
| Page grid | `createPage` | `{ title, description, actions (elements), content (text\|element), footer (element), width: xs\|sm\|md\|lg\|xl, language }`; `banner`, `main`, `contentinfo`. Widths 320, 390, 768, 1024, 1440 px (default `lg`) |
| Page header | `createPageHeader` | `{ title, level 1–6, description, actions, language }`; heading and actions |
| Section | `createSection` | `{ id, title, level 2–6, content, actions }`; named through the heading |
| Form page | `createFormPage` | `{ title, form (element), actions, footer, width }` (default `sm`) |
| List-detail | `createListDetail` | `{ title, list, detail, listLabel, detailLabel, emptyText, footer, width }` (default `xl`); stacked below 768 px |
| Footer | `createFooter` | `{ version, imprintHref, privacyHref, language }`; imprint and privacy links, text "Version …" |
| Account menu | `createAccountMenu` | `{ id, name, items, onSettings, onSignOut, language }` based on `createMenu` |
| Settings page | `createSettingsPage` | `{ title, theme, language, onThemeChange, onLanguageChange, sections: [{ id, title, content }], footer, width }` |
| Light/dark | `createThemeToggle` | `{ theme: dark\|light, onChange(theme), language }`; `aria-pressed`, `setTheme(theme)` |
| Language | `createLanguageSwitch` | `{ id, language, onChange(language) }`; select field "de"/"en" |
| Style | `layout.css` | Classes `rj-page`, `rj-page-header`, `rj-section`, `rj-list-detail`, `rj-settings`, `rj-footer` (requires `components.css` and `composites.css`) |

Missing required values do not break the page: a missing title shows a "title missing" marker in ⟦ ⟧ brackets, a missing version "Version" with a "missing" marker; an unknown
language falls back to the default language (`src/i18n.js`). If the footer addresses are missing, the imprint and privacy links point to the defaults set in `src/layout.js`.

React: `createLayout(React)` from `@ehsanrajol/rj-design-system/react` returns `{ PageHeader, Section, Page, FormPage, ListDetail, Footer,
AccountMenu, ThemeToggle, LanguageSwitch, SettingsPage }` following the pattern of `createComposites`.

Example: `examples/layout/index.html` shows all patterns in light and dark at 390, 768 and 1440 px (`?embed=1&theme=light|dark` shows a
single view). Version 1.5.0 is prepared; the 2FA approval of the npm release is a separate step for Ehsan.
Open: Playwright E2E for the visible patterns runs in the full check in the merge train, not in `npm test`.

## Icons (since 1.6.0)

One icon set for all apps and the website: 24 grid, stroke 1.5, `currentColor`, square (square caps, miter joins), no radii.
The only round shape is the brand dot. Rules, fixed assignments (for example approve `check`, draft by Claude `sparkle`) and all
names: `docs/icons.md`, view: `examples/icons/index.html`. `icons.js` has no imports and can be shipped on its own;
`app-shell.js` imports it (apps that ship the AppShell ship `icons.js` next to it).

## Maintenance

1. Change values only in `tokens.json`, then run `npm run build` and `npm test`.
2. Raise the version in `package.json` following SemVer (new token: minor, changed
   value: patch, removed or renamed token: major).
3. After the merge to `main` the `Release` workflow prepares the new
   version with `npm stage publish` and sets the tag `vX.Y.Z`.
4. The owner approves it on npmjs.com (or with `npm stage approve <id>`) with 2FA.
   Only then can it be installed.

Rollback: pin the previous version in the app (`npm install @ehsanrajol/rj-design-system@<previous>`).
The secret `NPM_TOKEN` is an npm token with "Read and write (stage only)".

## Motion standard

The motion standard lives in `docs/motion.md` (status `approved` since 05.12.2026, implementation open).

## Brand standard and brand assets

The brand standard lives in `docs/brand/` (15 areas, English). The logo files ship in `brand/`:

```js
import lockup from "@ehsanrajol/rj-design-system/brand/rj-lockup-ink.svg";
```

| File | Use |
|---|---|
| `brand/rj-lockup-ink.svg`, `brand/rj-lockup-white.svg` | The RJ. lockup: ink on light grounds, white on dark grounds, accent and photos |
| `brand/rj-icon.svg`, `brand/st-icon.svg`, `brand/os-icon.svg`, `brand/lr-icon.svg` | App icons |

The files are byte-identical to their source and are never redrawn (`test/brand-assets.test.mjs`). Rules for grounds, clearspace, minimum size and misuse: `docs/brand/01-primary-logo.md` to `03-logo-clearspace.md`, shown on `examples/brand/identity.html`.
