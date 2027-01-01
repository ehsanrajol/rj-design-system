# Migration guide: 1.6.1 → 2.0.0

Status: prepared for 2.0.0. The npm registry currently lists `1.6.1` as the latest release; `2.0.0` is not published.

Entscheidung von EOS: this guide covers the public names of the package only. The per-app consumer search (EOS, Content Studio, Style, Learning, Portfolio) stays in the app tickets under EHS-2302 (offen).

Entscheidung von EOS: where a German public name exists, the new English name is used and the old one stays as a deprecated alias for one minor cycle. A grep over `src/*.js`, `src/*.css` and `tokens.json` found no German public identifier, so no alias is needed and every entry below is `unchanged`.

## Rename table (old → new)

Format: one line per name, `old → new`. `unchanged` means the name stays exactly as in 1.6.1.

### Import paths

Package `@ehsanrajol/rj-design-system`, subpath after the package name.

- `react` → unchanged
- `fonts/*` → unchanged
- `i18n.js` → unchanged
- `icons.js` → unchanged
- `patterns.js` → unchanged
- `fonts.css` → unchanged
- `format.js` → unchanged
- `layout.js` → unchanged
- `layout.css` → unchanged
- `tokens.css` → unchanged
- `tokens.json` → unchanged
- `app-shell.js` → unchanged
- `app-shell.css` → unchanged
- `components.js` → unchanged
- `components.css` → unchanged
- `composites.js` → unchanged
- `composites.css` → unchanged
- `validation.js` → unchanged
- `contract.js` → unchanged
- `conformance.js` → unchanged

### Exports

#### src/app-shell.js

- `APP_TARGETS` → unchanged
- `MAX_TABS` → unchanged
- `BRAND` → unchanged
- `validateConfig` → unchanged
- `buildModel` → unchanged
- `createAppShell` → unchanged
- `mount` → unchanged

#### src/components.js

- `BUTTON_VARIANTS` → unchanged
- `SIZES` → unchanged
- `TONES` → unchanged
- `INPUT_TYPES` → unchanged
- `createSpinner` → unchanged
- `createButton` → unchanged
- `createIconButton` → unchanged
- `createLink` → unchanged
- `createField` → unchanged
- `createChoice` → unchanged
- `createSwitch` → unchanged
- `createBadge` → unchanged
- `createStatus` → unchanged
- `createAvatar` → unchanged
- `createDivider` → unchanged
- `createTooltip` → unchanged

#### src/composites.js

- `rules` → unchanged
- `MESSAGE_TONES` → unchanged
- `createRequiredMark` → unchanged
- `createFieldGroup` → unchanged
- `createErrorSummary` → unchanged
- `createForm` → unchanged
- `createDialog` → unchanged
- `createConfirmDialog` → unchanged
- `createInlineMessage` → unchanged
- `createToast` → unchanged
- `createToaster` → unchanged
- `createTable` → unchanged
- `createCard` → unchanged
- `createTabs` → unchanged
- `createMenu` → unchanged
- `createSkeleton` → unchanged
- `createEmptyState` → unchanged
- `createErrorState` → unchanged

#### src/conformance.js

- `REPORT_SCHEMA` → unchanged
- `DISCLAIMER` → unchanged
- `installedVersion` → unchanged
- `DEPRECATED_COMPONENTS` → unchanged
- `TERMINOLOGY` → unchanged
- `checkTokens` → unchanged
- `checkScale` → unchanged
- `checkHierarchy` → unchanged
- `checkApiUsage` → unchanged
- `checkMarkup` → unchanged
- `checkWriting` → unchanged
- `checkSnapshot` → unchanged
- `checkInteractions` → unchanged
- `createReport` → unchanged
- `formatReport` → unchanged

#### src/contract.js

- `CONTRACT_SCHEMA` → unchanged
- `CONTRACT_VERSION` → unchanged
- `AREAS` → unchanged
- `SEVERITIES` → unchanged
- `TARGETS` → unchanged
- `rules` → unchanged
- `exportToItemId` → unchanged
- `itemIds` → unchanged
- `UNDOCUMENTED_EXPORTS` → unchanged
- `contract` → unchanged
- `getRule` → unchanged
- `getRules` → unchanged

#### src/dom.js

- `SVG_NS` → unchanged
- `isText` → unchanged
- `failure` → unchanged
- `requireConfig` → unchanged
- `requireText` → unchanged
- `requireOneOf` → unchanged
- `requireFunction` → unchanged
- `dom` → unchanged

#### src/format.js

- `PLACEHOLDER` → unchanged
- `TIME_ZONE` → unchanged
- `formatDate` → unchanged
- `formatTime` → unchanged
- `formatDateTime` → unchanged
- `formatNumber` → unchanged
- `formatCurrency` → unchanged

#### src/i18n.js

- `LANGUAGES` → unchanged
- `DEFAULT_LANGUAGE` → unchanged
- `messages` → unchanged
- `keys` → unchanged
- `resolveLanguage` → unchanged
- `t` → unchanged

#### src/icons.js

- `ICONS` → unchanged
- `ICON_NAMES` → unchanged
- `ICON_ATTRS` → unchanged
- `isIcon` → unchanged
- `createIcon` → unchanged
- `iconSvg` → unchanged

#### src/layout.js

- `PAGE_WIDTHS` → unchanged
- `THEMES` → unchanged
- `createPageHeader` → unchanged
- `createSection` → unchanged
- `createPage` → unchanged
- `createFormPage` → unchanged
- `createListDetail` → unchanged
- `createFooter` → unchanged
- `createAccountMenu` → unchanged
- `createThemeToggle` → unchanged
- `createLanguageSwitch` → unchanged
- `createSettingsPage` → unchanged

#### src/patterns.js

- `PATTERN_NAMES` → unchanged
- `PATTERN_GROUNDS` → unchanged
- `PATTERN_DENSITIES` → unchanged
- `PATTERN_CROPS` → unchanged
- `PATTERN_LIMITS` → unchanged
- `patternOptions` → unchanged
- `patternSvg` → unchanged

#### src/react.js

- `createAppShellComponent` → unchanged
- `createLayout` → unchanged
- `createComponents` → unchanged
- `createComposites` → unchanged

#### src/validation.js

- `isEmpty` → unchanged
- `validateRequired` → unchanged
- `validateLength` → unchanged
- `validateEmail` → unchanged
- `parseNumber` → unchanged
- `validateNumber` → unchanged
- `parseDate` → unchanged
- `validateDate` → unchanged
- `rules` → unchanged
- `validate` → unchanged

### CSS classes

- all `rj-*` classes (for example `rj-shell`, `rj-shell-content`) → unchanged

### Custom properties

- all `--rj-*` custom properties from `tokens.css` and `app-shell.css` (for example `--rj-shell-sidebar-width`) → unchanged
- all token names in `tokens.json` → unchanged

### Data attributes

- `data-active` → unchanged
- `data-app` → unchanged
- `data-focus` → unchanged
- `data-invalid` → unchanged
- `data-key` → unchanged
- `data-label` → unchanged
- `data-part` → unchanged
- `data-theme` → unchanged
- `data-width` → unchanged

### Default texts

- message keys in `i18n.js` (`common.save`, `common.cancel`, `common.delete`, `common.error`, `common.empty`, `common.loading`) → unchanged
- the `de` and `en` texts for these keys → unchanged

### Option names

- config fields of `createAppShell` (`groups`, `items`, `signOutForm`, `onSignOut`, `navigate`, `onAccount`, `accountHref`, `homeHref`, `settingsHref`, `app`) → unchanged
- config fields of the `create*` factories in `components.js`, `composites.js` and `layout.js` → unchanged

## Before / after

Because no public name changes, the migration is a version bump. The code below is identical before and after; only the dependency line changes.

### React

Before (1.6.1):

```json
{ "dependencies": { "@ehsanrajol/rj-design-system": "1.6.1" } }
```

```js
import * as React from "react";
import { createComponents } from "@ehsanrajol/rj-design-system/react";
import "@ehsanrajol/rj-design-system/components.css";

const { Button } = createComponents(React);
```

After (2.0.0):

```json
{ "dependencies": { "@ehsanrajol/rj-design-system": "2.0.0" } }
```

```js
import * as React from "react";
import { createComponents } from "@ehsanrajol/rj-design-system/react";
import "@ehsanrajol/rj-design-system/components.css";

const { Button } = createComponents(React);
```

### Vanilla

Before (1.6.1):

```js
import { createButton } from "@ehsanrajol/rj-design-system/components.js";
document.body.append(createButton({ label: "Save" }));
```

After (2.0.0): same code, with `"@ehsanrajol/rj-design-system": "2.0.0"` in `package.json`.

```js
import { createButton } from "@ehsanrajol/rj-design-system/components.js";
document.body.append(createButton({ label: "Save" }));
```

### Static HTML

Before (1.6.1):

```html
<link rel="stylesheet" href="node_modules/@ehsanrajol/rj-design-system/tokens.css">
<link rel="stylesheet" href="node_modules/@ehsanrajol/rj-design-system/fonts.css">
<body class="rj-page">...</body>
```

After (2.0.0): same markup, after `npm install @ehsanrajol/rj-design-system@2.0.0`.

```html
<link rel="stylesheet" href="node_modules/@ehsanrajol/rj-design-system/tokens.css">
<link rel="stylesheet" href="node_modules/@ehsanrajol/rj-design-system/fonts.css">
<body class="rj-page">...</body>
```
