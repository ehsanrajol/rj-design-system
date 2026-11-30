// Formatter ab 1.5.0: gültig, ungültig, Sommer-/Winterzeit in Europe/Berlin. Alle Werte sind synthetisch.
import { test } from "node:test";
import assert from "node:assert/strict";
import { formatCurrency, formatDate, formatDateTime, formatNumber, formatTime } from "../src/format.js";

// Intl setzt je nach ICU-Version geschützte Leerzeichen; für den Vergleich werden sie normalisiert.
const plain = (s) => s.replace(/[  ]/g, " ");

test("gültig", () => {
  const d = "2026-01-15T10:00:00Z";
  assert.equal(formatDate(d), "15.01.2026");
  assert.equal(formatDate(d, "en"), "15/01/2026");
  assert.equal(formatTime(d), "11:00");
  assert.equal(formatDateTime(d), "15.01.2026, 11:00");
  assert.equal(formatDate(new Date(d)), "15.01.2026");
  assert.equal(formatNumber(1234.5), "1.234,5");
  assert.equal(formatNumber("1234.5"), "1.234,5");
  assert.equal(formatNumber(1234.5, "en"), "1,234.5");
  assert.equal(plain(formatCurrency(1234.5)), "1.234,50 €");
  assert.equal(plain(formatCurrency(1234.5, "en")), "€1,234.50");
  assert.equal(formatNumber(0), "0");
});

test("ungültig", () => {
  for (const bad of [null, undefined, NaN, "abc", "", true, {}, new Date("x")]) {
    for (const fn of [formatDate, formatTime, formatDateTime, formatNumber, formatCurrency]) {
      assert.doesNotThrow(() => fn(bad));
      assert.equal(fn(bad), "–", `${fn.name}(${String(bad)})`);
    }
  }
  assert.equal(formatNumber(Infinity), "–");
  assert.equal(formatCurrency(5, "de", "keine"), "–");
});

test("Sommerzeit", () => {
  assert.equal(formatTime("2026-07-01T10:00:00Z"), "12:00");
  assert.equal(formatDateTime("2026-07-01T10:00:00Z"), "01.07.2026, 12:00");
});

test("Winterzeit", () => {
  assert.equal(formatTime("2026-01-15T10:00:00Z"), "11:00");
});

test("Zeitumstellung 2026-03-29 und 2026-10-25 mit exakter Uhrzeit", () => {
  assert.equal(formatTime("2026-03-29T00:59:00Z"), "01:59");
  assert.equal(formatTime("2026-03-29T01:00:00Z"), "03:00");
  assert.equal(formatTime("2026-10-25T00:59:00Z"), "02:59");
  assert.equal(formatTime("2026-10-25T01:00:00Z"), "02:00");
});

test("Datum folgt der Zeitzone Berlin, nicht UTC", () => {
  assert.equal(formatDate("2026-12-31T23:30:00Z"), "01.01.2027");
  assert.equal(formatTime("2026-12-31T23:30:00Z"), "00:30");
});
