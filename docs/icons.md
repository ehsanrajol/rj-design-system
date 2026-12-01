# RJ. Icons (ab 1.6.0)

Ein Icon-Satz für alle RJ.-Apps (EOS, Studio, Style, Learning) und ehsanrajol.com. Quelle: `src/icons.js`. Kein anderes Icon-Set (auch kein Lucide) daneben.

## Sprache

- Raster 24 × 24, Inhalt innerhalb von 2 px Rand. Strich 1.5, `currentColor`, keine Füllung.
- Eckig wie die Marke: Enden `square`, Ecken `miter`, keine Radien und keine Kurven. Erlaubt sind nur Linien, Polygone und Kreisbögen.
- Die einzige gefüllte runde Form ist der Markenpunkt: eine Scheibe mit 3 px Durchmesser (i-Punkt, Ausrufezeichen, „Mehr“, Schloss, Etikett, RSS, Ziel).
- Größen: 20 px in Navigation und Kacheln, 16 px in Buttons und Labels, 14 bis 16 px als Pfeil hinter Textlinks. Strich bleibt 1.5 im Raster.
- Dekorativ (`aria-hidden`). Jedes Icon steht neben einem Textlabel, vor dem Text. Allein nur bei sehr bekannten Aktionen (Schließen, Mehr), dann mit `aria-label`.
- Pfeil hinter dem Text ist die Ausnahme vom „vor dem Text“: Er zeigt die Richtung eines Textlinks (Website, Hinweise). `arrow-up-right` verlässt die Seite oder öffnet etwas, `arrow-right` geht weiter, `arrow-down` springt auf der Seite nach unten, `arrow-up` nach oben, `arrow-left` zurück.
- Gezielt statt überall: Hauptnavigation immer, Aktionen nur wenn das Icon die Aktion schneller erkennbar macht (Erzeugen, Freigeben, Löschen, Kopieren, Hoch- und Herunterladen, Extern öffnen). Kein Icon auf jedem „Speichern“.

## Nutzung

```js
import { createIcon, iconSvg, ICONS, ICON_NAMES } from "@ehsanrajol/rj-design-system/icons.js";

button.prepend(createIcon("trash", { size: 16 }));        // DOM
html = `<button>${iconSvg("check", { size: 16 })}Freigeben</button>`; // String (Server, Build, innerHTML)
createAppShell({ items: [{ key: "posts", label: "Posts", href: "/", icon: "board" }], ... });
```

`icons.js` hat keine Imports und lässt sich einzeln ausliefern. Unbekannte Namen werfen einen `TypeError`.

## Feste Zuordnung

| Bedeutung | Icon |
|---|---|
| Start, Übersicht | `home` |
| Posts, Board | `board` |
| Idee, neue Idee | `idea` |
| Research, Suche | `search` |
| Mit KI erzeugt (Entwurf, Bildideen, alles „von Claude“) | `sparkle` |
| Inspiration, Gemerktes | `bookmark` |
| Wochenplan, Termin | `calendar` |
| Später, Uhrzeit | `clock` |
| Aufnahmen, Foto | `camera` |
| Kennzahlen | `chart`, Entwicklung `trend` |
| Aufgaben | `tasks` |
| Mail | `mail`, Antwort `reply`, Senden `send` |
| Bearbeiten, Überarbeiten | `edit` |
| Freigeben, Erledigt | `check` |
| Zurücknehmen | `undo` |
| Neu erzeugen, erneut laden | `refresh` |
| Löschen, Verwerfen | `trash`, Schließen `close` |
| Hinzufügen | `plus` |
| Kopieren | `copy` |
| Hochladen, Herunterladen, Exportieren | `upload`, `download` |
| Extern ansehen | `external` |
| Konto, Einstellungen, Abmelden, Mehr | `user`, `settings`, `sign-out`, `more` |
| Formate: Text, Karte, Foto, Motion, Video, Karussell | `text`, `card`, `image`, `motion`, `clip`, `carousel` |
| Hinweis, Warnung, Rückfrage | `info`, `alert`, `help` |
| Sprache, Hell, Dunkel | `globe`, `sun`, `moon` |
| Kanäle | `linkedin`, `instagram`, `rss` |

## Alle Namen

`home`, `board`, `idea`, `search`, `calendar`, `clock`, `chart`, `trend`, `target`, `settings`, `user`, `sign-out`, `more`, `menu`, `apps`, `text`, `card`, `file`, `image`, `layers`, `video`, `motion`, `clip`, `carousel`, `camera`, `play`, `pause`, `mic`, `captions`, `scissors`, `book`, `message`, `hash`, `tag`, `bookmark`, `star`, `sparkle`, `bell`, `folder`, `archive`, `inbox`, `tasks`, `plus`, `minus`, `close`, `check`, `edit`, `trash`, `copy`, `download`, `upload`, `external`, `link`, `refresh`, `undo`, `reply`, `send`, `filter`, `sort`, `eye`, `eye-off`, `lock`, `arrow-right`, `arrow-left`, `arrow-up`, `arrow-down`, `arrow-up-right`, `chevron-down`, `chevron-up`, `chevron-left`, `chevron-right`, `info`, `alert`, `help`, `mail`, `globe`, `sun`, `moon`, `code`, `rss`, `linkedin`, `instagram`

Ansicht aller Icons in Hell und Dunkel, 16 bis 64 px: `examples/icons/index.html`.

## Neues Icon

Nur wenn kein vorhandenes die Bedeutung trägt. Im Raster zeichnen, Regeln oben einhalten, in `src/icons.js` eintragen, `test/icons.test.mjs` prüft Raster, Bögen und Strich. Neues Icon: Minor-Version; geänderte Form: Patch; entfernter Name: Major.
