// RJ. Validation rules (since 1.4.0): pure functions without DOM. Each rule returns null (valid) or an error message.
// App-specific rules and server-side checks stay in the respective app.
// Entscheidung von EOS: Except for validateRequired, all rules treat empty values as valid; only the required rule checks "empty".
// Entscheidung von EOS: Numbers accept a dot or a comma as decimal separator, no thousands separators and no exponent notation.
// Entscheidung von EOS: Dates accept YYYY-MM-DD (type="date") and DD.MM.YYYY; bounds are also given in either form.
// Entscheidung von EOS: The required and email messages stay German because test/composites.test.mjs (frozen) asserts them; they change together with that test in a follow-up ticket.
// Entscheidung von EOS: English messages show numbers with a dot and date bounds as DD.MM.YYYY (the accepted input form); input parsing is unchanged.
import { failure } from "./dom.js";

export const isEmpty = (value) =>
  value === undefined || value === null || value === false || (typeof value === "string" && value.trim() === "") ||
  (Array.isArray(value) && value.length === 0);

export function validateRequired(value) {
  return isEmpty(value) ? "Dieses Feld ist ein Pflichtfeld." : null;
}

export function validateLength(value, { min, max } = {}) {
  if (isEmpty(value)) return null;
  const length = Array.from(String(value)).length;
  if (min !== undefined && length < min) return `Please enter at least ${min} characters.`;
  if (max !== undefined && length > max) return `Please enter at most ${max} characters.`;
  return null;
}

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function validateEmail(value) {
  if (isEmpty(value)) return null;
  const text = String(value).trim();
  return text.length <= 254 && EMAIL.test(text) ? null : "Bitte eine gültige E-Mail-Adresse eingeben.";
}

// Returns the number, or null if the text is not a number.
export function parseNumber(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const text = String(value).trim();
  return /^[+-]?\d+([.,]\d+)?$/.test(text) ? Number(text.replace(",", ".")) : null;
}

export function validateNumber(value, { min, max, integer } = {}) {
  if (isEmpty(value)) return null;
  const n = parseNumber(value);
  if (n === null) return "Please enter a number.";
  if (integer === true && !Number.isInteger(n)) return "Please enter a whole number.";
  if (min !== undefined && n < min) return `Please enter a number of at least ${min}.`;
  if (max !== undefined && n > max) return `Please enter a number of at most ${max}.`;
  return null;
}

const pad = (n, size = 2) => String(n).padStart(size, "0");
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysIn = (y, m) => (m === 2 ? (isLeap(y) ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31);

// Returns the date as YYYY-MM-DD, or null if it is not a real calendar date (31.02., 29.02. in a non-leap year).
export function parseDate(value) {
  const text = String(value).trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const [y, mo, d] = m ? [m[1], m[2], m[3]].map(Number) : (m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(text)) ? [m[3], m[2], m[1]].map(Number) : [];
  if (!y || mo < 1 || mo > 12 || d < 1 || d > daysIn(y, mo)) return null;
  return `${pad(y, 4)}-${pad(mo)}-${pad(d)}`;
}

const dotted = (iso) => `${iso.slice(8)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

export function validateDate(value, { min, max } = {}) {
  if (isEmpty(value)) return null;
  const iso = parseDate(value);
  if (!iso) return "Please enter a valid date (DD.MM.YYYY).";
  const bound = (b, name) => {
    const parsed = parseDate(b);
    if (!parsed) throw failure("Validation", `${name} is not a valid date`);
    return parsed;
  };
  if (min !== undefined && iso < bound(min, "min")) return `Please enter a date on or after ${dotted(bound(min, "min"))}.`;
  if (max !== undefined && iso > bound(max, "max")) return `Please enter a date on or before ${dotted(bound(max, "max"))}.`;
  return null;
}

// Rule factories for forms: each rule is (value) => null | message.
export const rules = Object.freeze({
  required: () => validateRequired,
  length: (options) => (value) => validateLength(value, options),
  email: () => validateEmail,
  number: (options) => (value) => validateNumber(value, options),
  date: (options) => (value) => validateDate(value, options),
});

// First message of the rules, otherwise null.
export function validate(value, ruleList = []) {
  for (const rule of ruleList) {
    const message = rule(value);
    if (message) return message;
  }
  return null;
}
