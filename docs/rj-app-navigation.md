# RJ. App-Navigation (Vertrag)

Entscheidung von EOS: Der Vertrag aus dem Ticket EHS-1973 liegt hier, weil die Datei fehlte.

## Aufbau (ab 1.2.0, nach dem RJ-Navigationsstandard vom 24.11.2026)

- Ab 1024 px: feste Seitenleiste, 240 px. Reihenfolge: Marke (RJ.-Lockup, Strich, App-Name; Link zur Startseite), Hauptpunkte (flach oder in benannten Gruppen), unten Apps (Logo-Kachel plus Name, aktuelle App mit `aria-current`), Konto, Einstellungen, Abmelden.
- Darunter: obere Leiste nur mit der Marke und untere Tab-Leiste mit höchstens fünf Einträgen inklusive „Mehr“. `tab: true` wählt die Tabs, sonst die ersten vier. „Mehr“ enthält die übrigen Hauptpunkte, den App-Wechsler, Konto, Einstellungen und Abmelden; es schließt mit Escape (Fokus zurück) und mit einem Klick daneben.
- Kein toter Eintrag: ohne `accountHref` und `onAccount` entfällt „Konto“, mit `settingsHref: false` „Einstellungen“.
- Abmelden: Funktion `onSignOut` oder Formular `signOutForm` (`POST`, für Apps ohne eigene Sitzung).
- Klickziele mindestens 44 px, Tabs 56 px, unten `env(safe-area-inset-bottom)`, oben `env(safe-area-inset-top)`.
- Aktiv: `aria-current="page"` plus Balken, Fettung und Unterstreichung (nicht nur Farbe). Unbekannter `active`-Schlüssel: nichts aktiv.
- Zustände: hover, `:focus-visible`, `:active` (pressed), `[disabled]`.
- Icons: optional (`icon` = Name aus `icons.js`, ab 1.6.0; SVG-Pfad bleibt gültig), 20 px, Stroke 1.5, eckig, immer vor dem Text; in den Tabs über dem Text. Konto `user`, Einstellungen `settings`, Abmelden `sign-out`, Mehr `more`. Regeln: `docs/icons.md`.
- Der runde Markenpunkt ist die einzige Rundung und hat die Farbe der Schrift daneben.
- `focusMode: true` (Learning): nur Marke, keine Navigation.
- `update(config)` ändert Felder (z. B. `active`), ohne die Shell neu einzuhängen.

## Feste App-Ziele

| Kachel | Name | Ziel |
|---|---|---|
| OS. | EOS | https://os.ehsanrajol.com |
| ST. | Studio | https://studio.ehsanrajol.com |
| SY. | Style | https://style.ehsanrajol.com |
| LR. | Learning | https://learning.ehsanrajol.com |

Die Ziele sind nicht konfigurierbar.

## Konfiguration

`items` oder `groups` (Pflicht), `active`, `app`, `homeHref`, `navigate(item, event)`, `onSignOut` oder `signOutForm` (Pflicht), `onAccount`, `accountHref`, `settingsHref` (Standard `/settings`, `false` = kein Eintrag), `focusMode`. Ungültige Konfiguration wirft einen `TypeError`. Tabelle der Felder: README.
