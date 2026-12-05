// Formatters since 1.5.0: valid, invalid, summer/winter time in Europe/Berlin. All values are synthetic.
import { test } from "node:test";
import assert from "node:assert/strict";
import { formatCurrency, formatDate, formatDateTime, formatNumber, formatTime } from "../src/format.js";

// Depending on the ICU version, Intl emits non-breaking spaces; they are normalised for the comparison.
const plain = (s) => s.replace(/[  ]/g, " ");

test("valid",() => {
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

test("invalid",() => {
  for (const bad of [null, undefined, NaN, "abc", "", true, {}, new Date("x")]) {
    for (const fn of [formatDate, formatTime, formatDateTime, formatNumber, formatCurrency]) {
      assert.doesNotThrow(() => fn(bad));
      assert.equal(fn(bad), "–", `${fn.name}(${String(bad)})`);
    }
  }
  assert.equal(formatNumber(Infinity), "–");
  assert.equal(formatCurrency(5, "de", "none"), "–");
});

test("summer time",() => {
  assert.equal(formatTime("2026-07-01T10:00:00Z"), "12:00");
  assert.equal(formatDateTime("2026-07-01T10:00:00Z"), "01.07.2026, 12:00");
});

test("winter time",() => {
  assert.equal(formatTime("2026-01-15T10:00:00Z"), "11:00");
});

test("clock change 2026-03-29 and 2026-10-25 with exact time",() => {
  assert.equal(formatTime("2026-03-29T00:59:00Z"), "01:59");
  assert.equal(formatTime("2026-03-29T01:00:00Z"), "03:00");
  assert.equal(formatTime("2026-10-25T00:59:00Z"), "02:59");
  assert.equal(formatTime("2026-10-25T01:00:00Z"), "02:00");
});

test("date follows the Berlin time zone, not UTC",() => {
  assert.equal(formatDate("2026-12-31T23:30:00Z"), "01.01.2027");
  assert.equal(formatTime("2026-12-31T23:30:00Z"), "00:30");
});
