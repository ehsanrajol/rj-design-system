// Validation rules since 1.4.0: valid, invalid, edge cases, messages. All values are synthetic.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isEmpty, parseDate, parseNumber, rules, validate, validateDate, validateEmail, validateLength, validateNumber, validateRequired,
} from "../src/validation.js";

// Entscheidung von EOS: required and email stay German because test/composites.test.mjs (frozen) asserts them.
const REQUIRED = "Dieses Feld ist ein Pflichtfeld.";
const EMAIL = "Bitte eine gültige E-Mail-Adresse eingeben.";

test("required: empty, whitespace only, null, false and empty list are invalid; 0 and true pass", () => {
  for (const v of ["", "   ", null, undefined, false, []]) assert.equal(validateRequired(v), REQUIRED, String(v));
  for (const v of ["a", " a ", 0, true, ["x"]]) assert.equal(validateRequired(v), null, String(v));
  assert.equal(isEmpty("\t\n"), true);
});

test("length: bounds are valid, too short and too long report, characters count as code points, empty is valid", () => {
  assert.equal(validateLength("abc", { min: 3, max: 3 }), null);
  assert.equal(validateLength("ab", { min: 3 }), "Please enter at least 3 characters.");
  assert.equal(validateLength("abcd", { max: 3 }), "Please enter at most 3 characters.");
  assert.equal(validateLength("😀😀", { max: 2 }), null);
  assert.equal(validateLength("äöü", { max: 3 }), null);
  assert.equal(validateLength("", { min: 3 }), null);
  assert.equal(validateLength("anything"), null);
});

test("email: valid addresses, invalid forms, length limit", () => {
  for (const v of ["a@b.de", "first.last@sub.example.com", "a+tag@b.co", " a@b.de "]) assert.equal(validateEmail(v), null, v);
  for (const v of ["a@b", "a@@b.de", "a b@c.de", "@b.de", "a@.de", "a@b..de", "a@b.", "no-at.de"])
    assert.equal(validateEmail(v), EMAIL, v);
  assert.equal(validateEmail(`${"a".repeat(250)}@b.de`), EMAIL);
  assert.equal(validateEmail(""), null);
});

test("number: dot and comma, sign, invalid notations, bounds and whole numbers", () => {
  for (const v of ["12", "-3", "+3", "1,5", "1.5", "0", 4, 0]) assert.equal(validateNumber(v), null, String(v));
  for (const v of ["abc", "1e3", "1,2,3", "Infinity", "1.", ",5", "1 000", Number.NaN, Number.POSITIVE_INFINITY])
    assert.equal(validateNumber(v), "Please enter a number.", String(v));
  assert.equal(parseNumber("1,5"), 1.5);
  assert.equal(parseNumber("x"), null);
  assert.equal(validateNumber("1,5", { integer: true }), "Please enter a whole number.");
  assert.equal(validateNumber("2,0", { integer: true }), null);
  assert.equal(validateNumber("4", { min: 5 }), "Please enter a number of at least 5.");
  assert.equal(validateNumber("5", { min: 5, max: 5 }), null);
  assert.equal(validateNumber("6", { max: 5 }), "Please enter a number of at most 5.");
  assert.equal(validateNumber("1", { min: 1.5 }), "Please enter a number of at least 1.5.");
  assert.equal(validateNumber(""), null);
});

test("date: ISO and DD.MM.YYYY, leap years, impossible days, bounds", () => {
  for (const v of ["2024-02-29", "29.02.2024", "1.2.2025", "31.12.1999", "2000-02-29"]) assert.equal(validateDate(v), null, v);
  for (const v of ["2023-02-29", "29.02.1900", "31.04.2024", "2024-13-01", "00.01.2024", "2024-00-10", "0000-01-01", "2024-1-1", "tomorrow", "12/05/2024"])
    assert.equal(validateDate(v), "Please enter a valid date (DD.MM.YYYY).", v);
  assert.equal(parseDate("29.02.2024"), "2024-02-29");
  assert.equal(parseDate("5.3.2024"), "2024-03-05");
  assert.equal(parseDate("2023-02-29"), null);
  assert.equal(validateDate("2023-12-31", { min: "2024-01-01" }), "Please enter a date on or after 01.01.2024.");
  assert.equal(validateDate("2024-01-01", { min: "2024-01-01", max: "01.01.2024" }), null);
  assert.equal(validateDate("2025-01-01", { max: "31.12.2024" }), "Please enter a date on or before 31.12.2024.");
  assert.equal(validateDate(""), null);
  assert.throws(() => validateDate("2024-01-01", { min: "yesterday" }), /RJ Validation: min/);
});

test("validate and rules: first message wins, empty list is valid, factories bind the options", () => {
  assert.equal(validate("", [rules.required(), rules.email()]), REQUIRED);
  assert.equal(validate("x", [rules.required(), rules.email()]), EMAIL);
  assert.equal(validate("a@b.de", [rules.required(), rules.email()]), null);
  assert.equal(validate("x"), null);
  assert.equal(rules.length({ min: 2 })("a"), "Please enter at least 2 characters.");
  assert.equal(rules.number({ max: 1 })("2"), "Please enter a number of at most 1.");
  assert.equal(rules.date({ min: "2024-01-01" })("2020-01-01"), "Please enter a date on or after 01.01.2024.");
  assert.ok(Object.isFrozen(rules));
});

test("validation messages are english", () => {
  assert.equal(validateLength("a", { min: 2 }), "Please enter at least 2 characters.");
  assert.equal(validateLength("abc", { max: 2 }), "Please enter at most 2 characters.");
  assert.equal(validateNumber("x"), "Please enter a number.");
  assert.equal(validateNumber("1.5", { integer: true }), "Please enter a whole number.");
  assert.equal(validateNumber("1", { min: 2 }), "Please enter a number of at least 2.");
  assert.equal(validateNumber("3", { max: 2 }), "Please enter a number of at most 2.");
  assert.equal(validateDate("x"), "Please enter a valid date (DD.MM.YYYY).");
  assert.equal(validateDate("2024-01-01", { min: "2024-02-01" }), "Please enter a date on or after 01.02.2024.");
  assert.equal(validateDate("2024-03-01", { max: "2024-02-01" }), "Please enter a date on or before 01.02.2024.");
  // The failure cases still reject: empty (required), too short, invalid email.
  assert.notEqual(validateRequired(""), null);
  assert.notEqual(validateLength("a", { min: 2 }), null);
  assert.notEqual(validateEmail("not-an-email"), null);
});
