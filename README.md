# RJ. Design System

Markentokens und Schrift für EOS, ehsanrajol.com, Content Studio und Style.
Eine Quelle (`tokens.json`), daraus wird `tokens.css` erzeugt.

## Installation

```bash
npm install @ehsanrajol/rj-design-system
```

## Nutzung

CSS (ohne React, ohne Build-Werkzeug):

```css
@import "@ehsanrajol/rj-design-system/fonts.css";
@import "@ehsanrajol/rj-design-system/tokens.css";

body { background: var(--bg); color: var(--text); font-family: var(--font-sans); }
```

JSON (z. B. für Diagramme oder Tests):

```js
import tokens from "@ehsanrajol/rj-design-system/tokens.json" with { type: "json" };
```

| Export | Inhalt |
|---|---|
| `./tokens.css` | Variablen. Dunkel ist Standard, `data-theme="light"` schaltet auf Hell, `data-theme="system"` folgt dem Gerät. |
| `./tokens.json` | Dieselben Werte als JSON |
| `./fonts.css` | `@font-face` für Jost (400 Text, 500 Headlines) |
| `./fonts/*` | Jost als WOFF2 mit Lizenz (SIL OFL 1.1) |

Regeln: Markenblau `#192BC2` für Flächen (`--accent`), blaue Schrift und Rahmen
über `--accent-ink`. Keine Radien (`--radius: 0`), keine Verläufe, Schatten nur
bei Dialogen.

## AppShell (ab 1.1.0, nach RJ-Navigationsstandard ab 1.2.0)

Name: RJ. AppShell (`@ehsanrajol/rj-design-system`). Vertrag: `docs/rj-app-navigation.md`.

```js
import { createAppShell } from "@ehsanrajol/rj-design-system/app-shell.js";
import "@ehsanrajol/rj-design-system/app-shell.css";

const shell = createAppShell(
  {
    app: "st", // os, st, sy, lr: App-Name in der Marke, aktuelle App im Wechsler
    homeHref: "/",
    items: [{ key: "home", label: "Start", href: "/", tab: true }],
    active: "home",
    navigate: (item, event) => {},
    accountHref: "https://os.ehsanrajol.com/login",
    settingsHref: false, // ohne Einstellungsseite kein Eintrag
    signOutForm: { action: "https://os.ehsanrajol.com/auth/logout", fields: { next: location.origin } },
  },
  { container: document.getElementById("shell") },
);
shell.update({ active: "home" }); // ändert Felder, ohne neu einzuhängen
```

Konfigurationsfelder ab 1.2.0 (jede Config aus 1.1 bleibt gültig):

| Feld | Bedeutung |
|---|---|
| `items` | Hauptpunkte `{ key, label, href, icon?, disabled?, tab? }`. `icon` ist ab 1.6.0 ein Name aus `icons.js` (z. B. `board`), ein SVG-Pfad bleibt gültig; Konto, Einstellungen, Abmelden und Mehr tragen feste Icons. `tab: true` wählt die Tabs unter 1024 px, sonst die ersten vier. |
| `groups` | Statt `items`: benannte Gruppen `{ key, label, hint?, items }` (z. B. Studio: Geschäftlich und Privat). |
| `active` | Schlüssel des aktuellen Punkts; unbekannt: nichts aktiv. |
| `app`, `homeHref` | Marke „RJ. \| Studio“ als Link zur Startseite; die App ist im Wechsler mit `aria-current` markiert. |
| `navigate` | `(item, event)`; ohne die Funktion folgen die Links ihrem `href`. |
| `onAccount`, `accountHref` | „Konto“ als Schaltfläche oder Link; ohne beides entfällt der Eintrag. |
| `settingsHref` | Standard `/settings`; `false` lässt „Einstellungen“ weg. |
| `onSignOut`, `signOutForm` | Abmelden als Funktion oder als Formular `POST` (`{ action, fields }`). Eines von beiden ist Pflicht. |
| `focusMode` | Nur die Marke, keine Navigation (Learning im Lernfokus). |

Rückgabe: `{ element, model, update(config), destroy() }`. Unter 1024 px liegen übrige Punkte, Wechsler, Konto,
Einstellungen und Abmelden unter „Mehr“ (schließt mit Escape und Klick daneben).

React (react ist optionale peerDependency, ab 1.1.1 React 18 oder 19): `createAppShellComponent(React)` aus `@ehsanrajol/rj-design-system/react`
liefert die Komponente `<AppShell config={...} />`.

Ab 1.1.1 gibt es zusätzlich `mount(target, config)` aus `app-shell.js` (zeigt Mount-Fehler im Ziel an, siehe `docs/app-shell.md`).

Die vier App-Ziele (EOS, Studio, Style, Learning) sind fest.

### Testvertrag

- Marke: Link „RJ. <App-Name>“ zu `homeHref`.
- Ab 1024 px: `navigation` „Main navigation“, 240 px breit. Reihenfolge: Marke, Hauptpunkte (mit `groups` je ein `group`), App-Wechsler, „Account“, „Settings“, Button „Sign out“.
- Wechsler: `list` „Apps“ mit vier Links (EOS, Studio, Style, Learning); die eigene App trägt `aria-current="page"`.
- Unter 1024 px: Leiste oben mit der Marke, `navigation` „Tabs“ mit den `tab: true`-Punkten (höchstens 5) und Button „More“ (`aria-expanded`); der Rest erscheint erst nach dem Klick.
- Beide Leisten stehen immer im DOM, das CSS blendet eine aus.
- React-Adapter: baut erst im Browser auf und bei jedem neuen `config`-Objekt neu; `config` mit `useMemo` stabil halten.

## Foundations und Bausteine (ab 1.3.0)

Foundations stehen in `tokens.json` (`foundation`) und erscheinen in `tokens.css` themenunabhängig als Variablen:
`--space-1…7` (4, 8, 12, 16, 24, 32, 48 px), `--font-size-xs…xl` (12, 13, 16, 18, 24 px), `--line-height-tight|normal`,
`--breakpoint-xs…xl` (320, 390, 768, 1024, 1440 px; in `@media` als Zahl schreiben, Variablen gelten dort nicht),
`--focus-ring`, `--focus-offset`, `--duration-fast|normal`, `--z-sticky|tabs|dropdown|overlay|tooltip`, `--target-min` (44 px).
Schriftgewichte bleiben `--font-weight-text` (400) und `--font-weight-headline` (500).

```js
import "@ehsanrajol/rj-design-system/components.css";
import { createButton, createField } from "@ehsanrajol/rj-design-system/components.js";
import { createIcon, ICONS } from "@ehsanrajol/rj-design-system/icons.js";

const save = createButton({ label: "Speichern", variant: "primary", onClick: () => {} }, { document });
container.append(save.element); // save.setLoading(true), save.setDisabled(true), save.destroy()
```

Jede Factory aus `components.js` nimmt `(config, { document })`, wirft bei ungültiger Config einen `TypeError` („RJ Button: config.label …“)
und liefert `{ element, destroy() }` plus Zustandsmethoden. Alle Bausteine nutzen nur Tokens (Hell und Dunkel), Radius 0, Klickziel 44 px.

| Baustein | Import (`@ehsanrajol/rj-design-system/…`) | Schnittstelle |
|---|---|---|
| Button | `components.js` → `createButton` | `{ label, variant: primary\|secondary\|quiet\|danger, size: sm\|md\|lg, type, loading, disabled, onClick }`; `setLoading(bool)` (setzt `aria-busy`), `setDisabled(bool)` |
| IconButton | `createIconButton` | `{ label (Pflicht, Screenreader-Name), icon, variant, size, disabled, onClick }` |
| Link | `createLink` | `{ label, href, external }` (extern: `target="_blank"`, `rel`, Hinweis für Screenreader) |
| Eingabefeld, Textbereich, Auswahl | `createField` | `{ id, label, kind: input\|textarea\|select, type, name, value, help, error, placeholder, required, disabled, options (Auswahl), onInput }`; `setError(text\|null)`, `control` |
| Checkbox, Radio | `createChoice` | `{ id, label, kind: checkbox\|radio, name (Radio Pflicht), value, checked, help, error, disabled, onChange }`; `setError`, `control`. Radios gehören in ein `fieldset` mit `legend`. |
| Schalter | `createSwitch` | `{ label, checked, disabled, onChange(on, event) }`; `setChecked(bool)`; `role="switch"` |
| Badge | `createBadge` | `{ label, tone: neutral\|success\|warning\|error\|info }` |
| Status | `createStatus` | `{ label, tone: success\|warning\|error\|info }` (Marker plus Text) |
| Avatar | `createAvatar` | `{ name (Pflicht), src }` (ohne `src` Initialen) |
| Trennlinie | `createDivider` | `{ orientation: horizontal\|vertical }` |
| Spinner | `createSpinner` | `{ label }` (ohne Label dekorativ) |
| Tooltip | `createTooltip` | `{ id, text, target (Element) }`; `show()`, `hide()`; Fokus, Hover, Escape |
| Icons | `icons.js` → `createIcon(name, { size, className })`, `iconSvg(name, { size, className })`, `ICONS`, `ICON_NAMES`, `isIcon` | ab 1.6.0 der ganze RJ.-Icon-Satz (über 80 Icons, 24er viewBox, Stroke 1.5, eckig), siehe `docs/icons.md` |
| Stil | `components.css` | Klassen `rj-btn`, `rj-field`, `rj-choice`, `rj-switch`, `rj-badge`, `rj-status`, `rj-avatar`, `rj-divider`, `rj-spinner`, `rj-tooltip`, `rj-link`, `rj-icon` |

React: `createComponents(React)` aus `@ehsanrajol/rj-design-system/react` liefert `{ Button, IconButton, Link, Field, Choice, Switch, Badge,
Status, Avatar, Divider, Spinner, Tooltip }`. Props sind die Config des Bausteins plus `className` und `document`. Ein Baustein wird bei
geänderten Props neu aufgebaut, außer bei Funktionen (`onClick`, `onInput` …): `value` und `checked` sind Startwerte, ihre Änderung baut den
Baustein neu auf.

Beispiel mit allen Zuständen: `examples/components/index.html` (Thema über `?theme=light|dark|system`); `examples/components/overview.html`
zeigt Hell und Dunkel bei 390 und 1440 px nebeneinander.

Offen (Owner): Abgleich mit `docs/rj-design-system-inventur.md` (iEhsanOS), das hier nicht lesbar war. Werte und Icons stammen aus
`src/app-shell.css` und den Bausteinen selbst; ein Info-Farbtoken gibt es nicht, Info nutzt `--accent-ink`. Die 2FA-Freigabe von 1.3.0 ist
ein eigener Schritt.

## Zusammengesetzte Bausteine und Validierung (ab 1.4.0)

Bausteine aus den Grundbausteinen (1.3.0); alle bisherigen Exporte bleiben unverändert. Gleiche Regeln: nur Tokens, Radius 0, Hell und
Dunkel, Klickziel 44 px, `TypeError` bei ungültiger Config, `{ element, destroy(), … }`.

```js
import "@ehsanrajol/rj-design-system/components.css";
import "@ehsanrajol/rj-design-system/composites.css";
import { createField } from "@ehsanrajol/rj-design-system/components.js";
import { createForm, createDialog, rules } from "@ehsanrajol/rj-design-system/composites.js";

const mail = createField({ id: "mail", label: "E-Mail", type: "email" }, { document });
const form = createForm({
  fields: [{ name: "mail", field: mail, required: true, rules: [rules.email()] }],
  submitLabel: "Senden",
  onSubmit: (values) => {}, // nur bei gültigen Feldern
}, { document });
```

| Baustein | Import (`…/composites.js`) | Schnittstelle |
|---|---|---|
| Pflichtmarke | `createRequiredMark` | `{}`; „ *“ sichtbar, „(Pflichtfeld)“ für Screenreader |
| Feldgruppe | `createFieldGroup` | `{ id, legend, fields, help, required }` (`fieldset` mit `legend`, z. B. für Radios) |
| Fehlerzusammenfassung | `createErrorSummary` | `{ title }`; `show([{ control, label, message }])`, `hide()`; `role="alert"`, Links springen zum Feld |
| Formular | `createForm` | `{ id, fields: [{ name, field, rules, required, label }], submitLabel, summaryTitle, onSubmit(values, event) }`; `validate()`, `values()`. Fehler am Feld (`aria-invalid`, `aria-describedby`), Zusammenfassung, Fokus auf das erste fehlerhafte Feld, `aria-required` und Pflichtmarke bei `required` |
| Dialog | `createDialog` | `{ id, title, content (Text\|Element), actions (Elemente), role: dialog\|alertdialog, closeLabel, initialFocus, open, onClose }`; `open()`, `close()`, `isOpen`. Modal, Fokusfalle, Escape, Klick auf den Hintergrund, Fokus kehrt zurück |
| Bestätigungsdialog | `createConfirmDialog` | `{ id, title, message, tone: primary\|danger, confirmLabel, cancelLabel, onConfirm, onCancel }`; `alertdialog`, bei `danger` liegt der Fokus zuerst auf „Abbrechen“ |
| Toast | `createToast` | `{ tone: success\|warning\|error\|info, message, title, duration (ms, 0 = bleibt), dismissLabel, onClose }`; Erfolg und Info `role="status"` und nach 6000 ms weg, Warnung und Fehler `role="alert"` und bleiben bis zum Schließen; Hover und Fokus pausieren |
| Toaster | `createToaster` | `{ label }`; `show(toastConfig)`, `clear()`; benannte Region für Toasts |
| Inline-Meldung | `createInlineMessage` | `{ tone, message, title }`; Rollen wie beim Toast |
| Tabelle | `createTable` | `{ caption, columns: [{ key, label, sortable, format }], rows, emptyText, sort: { key, direction }, onSort }`; `setRows`, `sortBy(key, direction)`, `getSort()`. `aria-sort`, leerer Zustand, unter 768 px jede Zeile als Karte |
| Karte | `createCard` | `{ title, level 2–6, content, footer }` |
| Tabs | `createTabs` | `{ id, label, tabs: [{ key, label, panel }], active, onChange }`; `select(key)`, `getActive()`; Pfeile, Home, Ende |
| Menü | `createMenu` | `{ id, label, variant, items: [{ key, label, disabled, onSelect }] }`; `open()`, `close()`; Pfeile, Home, Ende, Escape, Tab |
| Ladezustand | `createSkeleton` | `{ lines 1–12, label }` |
| Leerzustand | `createEmptyState` | `{ title, text, action (Element) }` |
| Fehlerzustand | `createErrorState` | `{ title, text, retryLabel, onRetry }`; `role="alert"` |
| Stil | `composites.css` | Klassen `rj-form`, `rj-group`, `rj-summary`, `rj-dialog`, `rj-overlay`, `rj-message`, `rj-toast`, `rj-table`, `rj-card`, `rj-tabs`, `rj-menu`, `rj-skeleton`, `rj-state` (setzt `components.css` voraus) |

Validierungsregeln (`…/validation.js`) sind reine Funktionen: Wert rein, `null` (gültig) oder deutsche Meldung raus. Leere Werte sind für jede Regel
außer der Pflichtregel gültig. Fachregeln und Serverprüfung bleiben in der jeweiligen App.

| Funktion | Regel | Fabrik für Formulare |
|---|---|---|
| `validateRequired(value)` | nicht leer (auch nicht nur Leerzeichen, `false` oder leere Liste) | `rules.required()` |
| `validateLength(value, { min, max })` | Länge in Zeichen (Codepunkte) | `rules.length(options)` |
| `validateEmail(value)` | einfache Adressform, höchstens 254 Zeichen | `rules.email()` |
| `validateNumber(value, { min, max, integer })` | Punkt oder Komma als Dezimaltrenner, keine Tausendertrenner | `rules.number(options)` |
| `validateDate(value, { min, max })` | `JJJJ-MM-TT` oder `TT.MM.JJJJ`, echtes Kalenderdatum | `rules.date(options)` |

Dazu `validate(value, [rules])` (erste Meldung), `isEmpty`, `parseNumber`, `parseDate`.

React: `createComposites(React)` aus `@ehsanrajol/rj-design-system/react` liefert `{ RequiredMark, FieldGroup, ErrorSummary, Form, Dialog,
ConfirmDialog, Toast, Toaster, InlineMessage, Table, Card, Tabs, Menu, Skeleton, EmptyState, ErrorState }` nach dem Muster von
`createComponents` (Config als Props plus `className`, `document`; Funktionen lösen keinen Neuaufbau aus).

Beispiel mit allen Zuständen: `examples/composites/index.html` (`?theme=light|dark|system`); `examples/composites/overview.html` zeigt Hell und Dunkel
bei 390, 768 und 1440 px. Die Version 1.4.0 ist vorbereitet; die 2FA-Freigabe ist ein eigener Schritt für Ehsan.

## Seitenlayout (ab 1.5.0)

Muster für Seiten interner Apps aus den Bausteinen von 1.3.0 und 1.4.0; alle bisherigen Exporte bleiben unverändert. Gleiche Regeln: nur Tokens,
Radius über `var(--radius)` (0), Hell und Dunkel, `TypeError` bei ungültiger Config, `{ element, destroy(), … }`. Auth, Rechte und Speichern bleiben
in den Apps: Menü und Umschalter rufen nur die übergebenen Callbacks und setzen kein `data-theme`. Die öffentliche Navigation von ehsanrajol.com
bleibt Ausnahme (EHS-1815).

```js
import "@ehsanrajol/rj-design-system/components.css";
import "@ehsanrajol/rj-design-system/composites.css";
import "@ehsanrajol/rj-design-system/layout.css";
import { createPage, createFooter } from "@ehsanrajol/rj-design-system/layout.js";

const footer = createFooter({ version: "1.5.0", imprintHref: "/impressum", privacyHref: "/datenschutz" }, { document });
const page = createPage({ title: "Übersicht", width: "lg", content: "…", footer: footer.element }, { document });
```

| Muster | Import (`…/layout.js`) | Schnittstelle |
|---|---|---|
| Seitenraster | `createPage` | `{ title, description, actions (Elemente), content (Text\|Element), footer (Element), width: xs\|sm\|md\|lg\|xl, language }`; `banner`, `main`, `contentinfo`. Breiten 320, 390, 768, 1024, 1440 px (Standard `lg`) |
| Seitenkopf | `createPageHeader` | `{ title, level 1–6, description, actions, language }`; Überschrift und Aktionen |
| Abschnitt | `createSection` | `{ id, title, level 2–6, content, actions }`; benannt über die Überschrift |
| Formularseite | `createFormPage` | `{ title, form (Element), actions, footer, width }` (Standard `sm`) |
| Liste-Detail | `createListDetail` | `{ title, list, detail, listLabel, detailLabel, emptyText, footer, width }` (Standard `xl`); unter 768 px untereinander |
| Footer | `createFooter` | `{ version, imprintHref, privacyHref, language }`; Links „Impressum“ und „Datenschutz“, Text „Version …“ |
| Konto-Menü | `createAccountMenu` | `{ id, name, items, onSettings, onSignOut, language }` auf Basis von `createMenu` |
| Einstellungsseite | `createSettingsPage` | `{ title, theme, language, onThemeChange, onLanguageChange, sections: [{ id, title, content }], footer, width }` |
| Hell/Dunkel | `createThemeToggle` | `{ theme: dark\|light, onChange(theme), language }`; `aria-pressed`, `setTheme(theme)` |
| Sprache | `createLanguageSwitch` | `{ id, language, onChange(language) }`; Auswahlfeld „de“/„en“ |
| Stil | `layout.css` | Klassen `rj-page`, `rj-page-header`, `rj-section`, `rj-list-detail`, `rj-settings`, `rj-footer` (setzt `components.css` und `composites.css` voraus) |

Fehlende Pflichtangaben brechen nicht: ein fehlender Titel zeigt „⟦Titel fehlt⟧“, eine fehlende Version „Version ⟦fehlt⟧“; eine unbekannte
Sprache fällt auf Deutsch zurück (`src/i18n.js`). Fehlen die Adressen im Footer, zeigen die Links auf `/impressum` und `/datenschutz`.

React: `createLayout(React)` aus `@ehsanrajol/rj-design-system/react` liefert `{ PageHeader, Section, Page, FormPage, ListDetail, Footer,
AccountMenu, ThemeToggle, LanguageSwitch, SettingsPage }` nach dem Muster von `createComposites`.

Beispiel: `examples/layout/index.html` zeigt alle Muster in Hell und Dunkel bei 390, 768 und 1440 px (`?embed=1&theme=light|dark` zeigt eine
einzelne Ansicht). Die Version 1.5.0 ist vorbereitet; die 2FA-Freigabe des npm-Releases ist ein eigener Schritt für Ehsan.
Offen: Playwright-E2E für die sichtbaren Muster läuft in der vollen Prüfung im Merge-Zug, nicht in `npm test`.

## Icons (ab 1.6.0)

Ein Icon-Satz für alle Apps und die Website: 24er Raster, Strich 1.5, `currentColor`, eckig (square, miter), keine Radien.
Die einzige runde Form ist der Markenpunkt. Regeln, feste Zuordnung (z. B. Freigeben `check`, Entwurf von Claude `sparkle`) und alle
Namen: `docs/icons.md`, Ansicht: `examples/icons/index.html`. `icons.js` hat keine Imports und kann einzeln ausgeliefert werden;
`app-shell.js` importiert es (Apps, die die AppShell ausliefern, liefern `icons.js` daneben aus).

## Wartung

1. Werte nur in `tokens.json` ändern, dann `npm run build` und `npm test`.
2. Version in `package.json` nach SemVer erhöhen (neues Token: Minor, geänderter
   Wert: Patch, entferntes oder umbenanntes Token: Major).
3. Nach dem Merge auf `main` bereitet der Workflow `Release` die neue
   Version mit `npm stage publish` vor und setzt das Tag `vX.Y.Z`.
4. Der Owner gibt sie auf npmjs.com (oder mit `npm stage approve <id>`) mit 2FA
   frei. Erst dann ist sie installierbar.

Rollback: in der App die Vorversion festlegen (`npm install @ehsanrajol/rj-design-system@<vorher>`).
Das Secret `NPM_TOKEN` ist ein npm-Token mit „Read and write (stage only)“.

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
