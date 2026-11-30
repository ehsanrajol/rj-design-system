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
- Fehler beim Mount (fehlendes Ziel oder ungültige Konfiguration) werfen einen `TypeError`. Ist ein Ziel vorhanden, zeigt es zusätzlich `role="alert"` mit der Meldung; bestehender Inhalt des Ziels bleibt bedienbar.
