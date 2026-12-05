// RJ. Formatters (since 1.5.0): pure functions based on Intl, no dependency.
// Entscheidung von EOS: Invalid input (null, undefined, NaN, text, empty) returns the fixed placeholder "–", never an exception.
// Entscheidung von EOS: Times are always shown in Europe/Berlin; language "de" uses de-DE, "en" uses en-GB, anything else "de".
// Entscheidung von EOS: Numbers accept number and numeric text (dot as decimal separator); dates accept Date, ISO text and timestamps.

export const PLACEHOLDER = "–";
export const TIME_ZONE = "Europe/Berlin";

const LOCALES = { de: "de-DE", en: "en-GB" };
const locale = (language) => LOCALES[language] ?? LOCALES.de;

const toDate = (value) => {
  if (value === null || value === undefined || value === "" || typeof value === "boolean") return null;
  const date = value instanceof Date ? value : typeof value === "string" || typeof value === "number" ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date : null;
};

const toNumber = (value) => {
  if (typeof value === "string" && /^\s*[+-]?\d+(\.\d+)?\s*$/.test(value)) value = Number(value);
  return typeof value === "number" && Number.isFinite(value) ? value : null;
};

const dateFormatter = (options) => (value, language = "de") => {
  const date = toDate(value);
  if (!date) return PLACEHOLDER;
  try {
    return new Intl.DateTimeFormat(locale(language), { timeZone: TIME_ZONE, ...options }).format(date);
  } catch {
    return PLACEHOLDER;
  }
};

export const formatDate = dateFormatter({ year: "numeric", month: "2-digit", day: "2-digit" });
export const formatTime = dateFormatter({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export const formatDateTime = dateFormatter({
  year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export function formatNumber(value, language = "de", options = {}) {
  const n = toNumber(value);
  if (n === null) return PLACEHOLDER;
  try {
    return new Intl.NumberFormat(locale(language), options).format(n);
  } catch {
    return PLACEHOLDER;
  }
}

export function formatCurrency(value, language = "de", currency = "EUR") {
  return formatNumber(value, language, { style: "currency", currency });
}
