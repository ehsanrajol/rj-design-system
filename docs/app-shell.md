# RJ. AppShell (Vanilla): Mount

Version: `mount` ab 1.1.1 (`@ehsanrajol/rj-design-system`); 1.1.0 hat nur `createAppShell(config, { container })`. Vertrag des Aufbaus: `rj-app-navigation.md`.

## Export-Pfad

```js
import { mount } from "@ehsanrajol/rj-design-system/app-shell.js";
import "@ehsanrajol/rj-design-system/app-shell.css";
```

## Mount-Signatur

`mount(target, config, options?) -> { element, model, destroy }`

- `target`: DOM-Element, in das die Shell eingehängt wird. Pflicht.
- `config`: wie `createAppShell` (Tabelle der Felder in der README; ab 1.2.0 auch `app`, `groups`, `accountHref`, `signOutForm`).
- `options.document`: optional, für Tests ohne Browser.

## Verhalten

- Ab 1024 px Seitenleiste (benannter Landmark `Hauptnavigation`), darunter obere Leiste und Tabs inklusive „Mehr“ (z. B. bei 390 px).
- Der aktuelle Eintrag trägt `aria-current="page"`.
- Abmelden ist ein `<button>`; Enter und Leertaste rufen `onSignOut` auf.
- Die Fakten des Abschnitts „Testvertrag“ stehen unten; test/app-shell.test.mjs prüft sie gegen `src/app-shell.js`.
- Fehler beim Mount (fehlendes Ziel oder ungültige Konfiguration) werfen einen `TypeError`. Ist ein Ziel vorhanden, zeigt es zusätzlich `role="alert"` mit der Meldung; bestehender Inhalt des Ziels bleibt bedienbar.

## Testvertrag

- Marke: Link „RJ. <App-Name>“ zu `homeHref`.
- Ab 1024 px: `navigation` „Main navigation“, 240 px breit (`src/app-shell.css`). Reihenfolge: Marke, Hauptpunkte (mit `groups` je ein `group`), App-Wechsler, „Account“, „Settings“, Button „Sign out“.
- Wechsler: `list` „Apps“ mit vier Links (EOS, Studio, Style, Learning); die eigene App trägt `aria-current="page"`.
- Unter 1024 px: Leiste oben mit der Marke, `navigation` „Tabs“ mit den `tab: true`-Punkten (höchstens 5, „More“ eingeschlossen) und Button „More“ (`aria-expanded`); der Rest erscheint erst nach dem Klick.
- Beide Leisten stehen immer im DOM, das CSS blendet eine aus.
- Ab 2.4.0 mit `collapsible: true`: Button „Collapse navigation“ bzw. „Expand navigation“ (`aria-expanded`, `aria-controls="rj-shell-sidebar"`) neben der Marke. Zugeklappt trägt das Wurzelelement `data-collapsed="true"`, die Seitenleiste ist 64 px breit, die Beschriftungen bleiben für Screenreader lesbar. Mit `storageKey` gilt die Wahl auf jeder Seite der App (`localStorage`). Der Fokus bleibt nach dem Klick auf dem Button. Unter 1024 px ändert sich nichts.
- React-Adapter: baut erst im Browser auf und bei jedem neuen `config`-Objekt neu; `config` mit `useMemo` stabil halten.
