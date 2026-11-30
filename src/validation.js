// RJ. Validierungsregeln (ab 1.4.0): reine Funktionen ohne DOM. Jede Regel liefert null (gültig) oder eine deutsche Fehlermeldung.
// Fachregeln und Serverprüfung bleiben in der jeweiligen App.
// Entscheidung von EOS: Außer validateRequired gelten alle Regeln für leere Werte als gültig; "leer" prüft allein die Pflichtregel.
// Entscheidung von EOS: Zahlen akzeptieren Punkt oder Komma als Dezimaltrenner, keine Tausendertrenner und keine Exponentenschreibweise.
// Entscheidung von EOS: Daten akzeptieren JJJJ-MM-TT (type="date") und TT.MM.JJJJ; Grenzen sind ebenfalls in einer der beiden Formen.
import { failure } from "./dom.js";

export const isEmpty = (value) =>
  value === undefined || value === null || value === false || (typeof value === "string" && value.trim() === "") ||
  (Array.isArray(value) && value.length === 0);

const decimal = (n) => String(n).replace(".", ",");

export function validateRequired(value) {
  return isEmpty(value) ? "Dieses Feld ist ein Pflichtfeld." : null;
}

export function validateLength(value, { min, max } = {}) {
  if (isEmpty(value)) return null;
  const length = Array.from(String(value)).length;
  if (min !== undefined && length < min) return `Bitte mindestens ${min} Zeichen eingeben.`;
  if (max !== undefined && length > max) return `Bitte höchstens ${max} Zeichen eingeben.`;
  return null;
}

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function validateEmail(value) {
  if (isEmpty(value)) return null;
  const text = String(value).trim();
  return text.length <= 254 && EMAIL.test(text) ? null : "Bitte eine gültige E-Mail-Adresse eingeben.";
}

// Liefert die Zahl oder null, wenn der Text keine Zahl ist.
export function parseNumber(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const text = String(value).trim();
  return /^[+-]?\d+([.,]\d+)?$/.test(text) ? Number(text.replace(",", ".")) : null;
}

export function validateNumber(value, { min, max, integer } = {}) {
  if (isEmpty(value)) return null;
  const n = parseNumber(value);
  if (n === null) return "Bitte eine Zahl eingeben.";
  if (integer === true && !Number.isInteger(n)) return "Bitte eine ganze Zahl eingeben.";
  if (min !== undefined && n < min) return `Bitte eine Zahl von mindestens ${decimal(min)} eingeben.`;
  if (max !== undefined && n > max) return `Bitte eine Zahl von höchstens ${decimal(max)} eingeben.`;
  return null;
}

const pad = (n, size = 2) => String(n).padStart(size, "0");
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysIn = (y, m) => (m === 2 ? (isLeap(y) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31);

// Liefert das Datum als JJJJ-MM-TT oder null, wenn es kein echtes Kalenderdatum ist (31.02., 29.02. im Nichtschaltjahr).
export function parseDate(value) {
  const text = String(value).trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const [y, mo, d] = m ? [m[1], m[2], m[3]].map(Number) : (m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text)) ? [m[3], m[2], m[1]].map(Number) : [];
  if (!y || mo < 1 || mo > 12 || d < 1 || d > daysIn(y, mo)) return null;
  return `${pad(y, 4)}-${pad(mo)}-${pad(d)}`;
}

const german = (iso) => `${iso.slice(8)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

export function validateDate(value, { min, max } = {}) {
  if (isEmpty(value)) return null;
  const iso = parseDate(value);
  if (!iso) return "Bitte ein gültiges Datum eingeben (TT.MM.JJJJ).";
  const bound = (b, name) => {
    const parsed = parseDate(b);
    if (!parsed) throw failure("Validierung", `${name} ist kein gültiges Datum`);
    return parsed;
  };
  if (min !== undefined && iso < bound(min, "min")) return `Bitte ein Datum ab dem ${german(bound(min, "min"))} eingeben.`;
  if (max !== undefined && iso > bound(max, "max")) return `Bitte ein Datum bis zum ${german(bound(max, "max"))} eingeben.`;
  return null;
}

// Regel-Fabriken für Formulare: jede Regel ist (value) => null | Meldung.
export const rules = Object.freeze({
  required: () => validateRequired,
  length: (options) => (value) => validateLength(value, options),
  email: () => validateEmail,
  number: (options) => (value) => validateNumber(value, options),
  date: (options) => (value) => validateDate(value, options),
});

// Erste Meldung der Regeln, sonst null.
export function validate(value, ruleList = []) {
  for (const rule of ruleList) {
    const message = rule(value);
    if (message) return message;
  }
  return null;
}
