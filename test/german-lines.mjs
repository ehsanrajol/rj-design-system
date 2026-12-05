// German detector shared by the English-only guards (EHS-2351, EHS-2399).
// Entscheidung von EOS: moved out of english-only.test.mjs, because importing a test file from another test file re-runs its tests nested and cancels them.

const WORDS = [
  "und", "oder", "nicht", "kein", "keine", "eine", "einer", "wird", "werden", "sind", "ohne", "auch", "nur", "dass", "wenn", "dann", "aber",
  "dem", "den", "des", "der", "das", "vom", "zum", "zur", "von", "für", "bei", "nach", "unter", "durch", "über",
  "Seite", "Schrift", "Baustein", "Bausteine", "Beispiel", "Hinweis", "Fehler", "Wert", "Werte", "Pflicht", "Titel", "Ansicht", "Zustand",
  "Aufgabe", "Freigabe", "Einstellungen", "Abmelden", "Konto", "Speichern", "Datenschutz", "Impressum", "Dunkel", "Gerät", "generiert", "veraltet",
];
const WORD = new RegExp(`(?<![\\p{L}])(?:${WORDS.join("|")})(?![\\p{L}])`, "iu");
const UMLAUT = /[äöüßÄÖÜ]/u;
// The mandated decision marker is a fixed phrase, not German prose.
const MARKER = /Entscheidung von EOS/g;

// Returns the lines (1-based) of a text that hold a German word or an umlaut.
export function germanLines(text) {
  return text.split("\n").flatMap((line, index) => {
    const plain = line.replace(MARKER, "");
    return WORD.test(plain) || UMLAUT.test(plain) ? [index + 1] : [];
  });
}
