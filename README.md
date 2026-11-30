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
