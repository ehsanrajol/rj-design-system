// RJ. Gemeinsame Texte (ab 1.5.0): reine Funktionen ohne DOM. Fachtexte bleiben in den Apps.
// Entscheidung von EOS: Sprachen sind "de" und "en"; eine unbekannte Sprache fällt auf "de" zurück.
// Entscheidung von EOS: Ein unbekannter Schlüssel liefert sichtbar "⟦schluessel⟧" statt eines leeren Texts und wirft nie.

export const LANGUAGES = Object.freeze(["de", "en"]);
export const DEFAULT_LANGUAGE = "de";

export const messages = Object.freeze({
  de: Object.freeze({
    "common.save": "Speichern",
    "common.cancel": "Abbrechen",
    "common.delete": "Löschen",
    "common.error": "Es ist ein Fehler aufgetreten.",
    "common.empty": "Keine Einträge vorhanden.",
    "common.loading": "Wird geladen …",
  }),
  en: Object.freeze({
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.error": "An error occurred.",
    "common.empty": "No entries yet.",
    "common.loading": "Loading …",
  }),
});

export const keys = Object.freeze(Object.keys(messages[DEFAULT_LANGUAGE]));

export const resolveLanguage = (language) => (LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE);

export function t(key, language = DEFAULT_LANGUAGE) {
  const table = messages[resolveLanguage(language)];
  const text = typeof key === "string" && Object.hasOwn(table, key) ? table[key] : "";
  return text || `⟦${String(key)}⟧`;
}
