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
| `items` | Hauptpunkte `{ key, label, href, icon?, disabled?, tab? }`. `tab: true` wählt die Tabs unter 1024 px, sonst die ersten vier. |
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
| Icons | `icons.js` → `createIcon(name, { size })`, `ICONS` | check, chevron-down, close, plus, info, alert (24er viewBox, Stroke 1.5) |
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
