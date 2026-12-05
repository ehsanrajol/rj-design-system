// RJ. Shared texts (since 1.5.0): pure functions without DOM. Domain-specific texts stay in the apps.
// Entscheidung von EOS: Languages are "de" and "en"; an unknown language falls back to "de".
// Entscheidung von EOS: An unknown key visibly returns "⟦key⟧" instead of an empty text and never throws.
// The de table below is translation content and stays German.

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
