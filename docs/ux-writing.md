# UX-Regeln für Texte (ab 1.5.0)

Gemeinsame Texte liegen in `src/i18n.js` (`t(key, language)`), Zahlen, Beträge und Zeiten formatiert `src/format.js`. Fachtexte bleiben in den Apps.

Entscheidung von EOS: Die Regeln gelten für Deutsch; die englischen Texte folgen sinngemäß (Anrede neutral, Gegenwart, Ursache plus nächster Schritt).

## Anrede

Wir sprechen Nutzende mit „Sie“ an, nie mit „du“, und vermeiden Anreden wie „User“ oder „Kunde“ in Meldungen.

- Gut: „Bitte geben Sie eine gültige E-Mail-Adresse ein.“
- Schlecht: „Gib deine E-Mail-Adresse ein.“

Kurze Schaltflächen und Feldmeldungen dürfen ohne Anrede auskommen („Speichern“, „Bitte eine Zahl eingeben.“).

## Zeitform

Meldungen stehen im Präsens; das Perfekt nennt ein abgeschlossenes Ergebnis. Kein Futur und keine Vermutung („wird wohl“).

- Gut: „Die Änderungen sind gespeichert.“
- Schlecht: „Die Änderungen werden gespeichert worden sein.“

Laufende Vorgänge enden mit „ …“: „Wird geladen …“.

## Fehlermeldungen: Ursache plus nächster Schritt

Jede Fehlermeldung nennt, was schiefging, und was als Nächstes zu tun ist. Keine Schuldzuweisung, keine technischen Codes im Haupttext.

- Gut: „Die Datei ist größer als 5 MB. Bitte wählen Sie eine kleinere Datei.“
- Schlecht: „Fehler 413.“

Ist die Ursache unbekannt, sagen wir das und nennen trotzdem einen Schritt: „Das hat nicht geklappt. Bitte versuchen Sie es in einer Minute erneut.“

## Platzhalter und fehlende Texte

- Ungültige oder fehlende Werte zeigen die Formatter als „–“, nie leer und nie „NaN“.
- Ein unbekannter Textschlüssel erscheint sichtbar als `⟦schluessel⟧`, damit er beim Testen auffällt.
