# RJ. App-Navigation (Vertrag)

Entscheidung von EOS: Der Vertrag aus dem Ticket EHS-1973 liegt hier, weil die Datei fehlte.

## Aufbau

- Ab 1024 px: feste Seitenleiste, 240 px. DOM-Reihenfolge: Marke `RJ. | App`, Hauptpunkte, App-Kacheln `OS.` `ST.` `SY.` `LR.`, Konto, Einstellungen, Abmelden.
- Darunter: obere Leiste (Marke, Konto, Einstellungen, Abmelden) und untere Tab-Leiste mit höchstens fünf Einträgen inklusive „Mehr“ (ab 6 Hauptpunkten: 4 Tabs plus „Mehr“ mit allen übrigen).
- Klickziele mindestens 44 px, unten `env(safe-area-inset-bottom)`.
- Aktiv: `aria-current="page"` plus Balken, Fettung und Unterstreichung (nicht nur Farbe). Unbekannter `active`-Schlüssel: nichts aktiv.
- Zustände: hover, `:focus-visible`, `:active` (pressed), `[disabled]`.
- Icons: optional (`icon` = SVG-Pfad, 24er viewBox), 20 px, Stroke 1.5, immer vor dem Text.
- `focusMode: true` (Learning): nur Marke, keine Navigation.

## Feste App-Ziele

| Kachel | Ziel |
|---|---|
| OS. | https://os.ehsanrajol.com |
| ST. | https://studio.ehsanrajol.com |
| SY. | https://style.ehsanrajol.com |
| LR. | https://learning.ehsanrajol.com |

Die Ziele sind nicht konfigurierbar.

## Konfiguration

`items` (Pflicht: `{ key, label, href, icon?, disabled? }`), `active`, `navigate(item, event)`, `onSignOut` (Pflicht), `onAccount`, `settingsHref` (Standard `/settings`), `focusMode`. Ungültige Konfiguration wirft einen `TypeError`.
