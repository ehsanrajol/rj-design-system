// Validierungsregeln ab 1.4.0: gültig, ungültig, Grenzfälle, deutsche Meldungen. Alle Werte sind synthetisch.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isEmpty, parseDate, parseNumber, rules, validate, validateDate, validateEmail, validateLength, validateNumber, validateRequired,
} from "../src/validation.js";

test("Pflicht: leer, nur Leerzeichen, null, false und leere Liste sind ungültig; 0 und true gelten", () => {
  for (const v of ["", "   ", null, undefined, false, []]) assert.equal(validateRequired(v), "Dieses Feld ist ein Pflichtfeld.", String(v));
  for (const v of ["a", " a ", 0, true, ["x"]]) assert.equal(validateRequired(v), null, String(v));
  assert.equal(isEmpty("\t\n"), true);
});

test("Länge: Grenzen sind gültig, zu kurz und zu lang melden, Zeichen zählen als Codepunkte, leer ist gültig", () => {
  assert.equal(validateLength("abc", { min: 3, max: 3 }), null);
  assert.equal(validateLength("ab", { min: 3 }), "Bitte mindestens 3 Zeichen eingeben.");
  assert.equal(validateLength("abcd", { max: 3 }), "Bitte höchstens 3 Zeichen eingeben.");
  assert.equal(validateLength("😀😀", { max: 2 }), null);
  assert.equal(validateLength("äöü", { max: 3 }), null);
  assert.equal(validateLength("", { min: 3 }), null);
  assert.equal(validateLength("irgendwas"), null);
});

test("E-Mail: gültige Adressen, ungültige Formen, Längengrenze", () => {
  for (const v of ["a@b.de", "vorname.nachname@sub.example.com", "a+tag@b.co", " a@b.de "]) assert.equal(validateEmail(v), null, v);
  for (const v of ["a@b", "a@@b.de", "a b@c.de", "@b.de", "a@.de", "a@b..de", "a@b.", "ohne-at.de"])
    assert.equal(validateEmail(v), "Bitte eine gültige E-Mail-Adresse eingeben.", v);
  assert.equal(validateEmail(`${"a".repeat(250)}@b.de`), "Bitte eine gültige E-Mail-Adresse eingeben.");
  assert.equal(validateEmail(""), null);
});

test("Zahl: Punkt und Komma, Vorzeichen, ungültige Schreibweisen, Grenzen und ganze Zahlen", () => {
  for (const v of ["12", "-3", "+3", "1,5", "1.5", "0", 4, 0]) assert.equal(validateNumber(v), null, String(v));
  for (const v of ["abc", "1e3", "1,2,3", "Infinity", "1.", ",5", "1 000", Number.NaN, Number.POSITIVE_INFINITY])
    assert.equal(validateNumber(v), "Bitte eine Zahl eingeben.", String(v));
  assert.equal(parseNumber("1,5"), 1.5);
  assert.equal(parseNumber("x"), null);
  assert.equal(validateNumber("1,5", { integer: true }), "Bitte eine ganze Zahl eingeben.");
  assert.equal(validateNumber("2,0", { integer: true }), null);
  assert.equal(validateNumber("4", { min: 5 }), "Bitte eine Zahl von mindestens 5 eingeben.");
  assert.equal(validateNumber("5", { min: 5, max: 5 }), null);
  assert.equal(validateNumber("6", { max: 5 }), "Bitte eine Zahl von höchstens 5 eingeben.");
  assert.equal(validateNumber("1", { min: 1.5 }), "Bitte eine Zahl von mindestens 1,5 eingeben.");
  assert.equal(validateNumber(""), null);
});

test("Datum: ISO und TT.MM.JJJJ, Schaltjahre, unmögliche Tage, Grenzen", () => {
  for (const v of ["2024-02-29", "29.02.2024", "1.2.2025", "31.12.1999", "2000-02-29"]) assert.equal(validateDate(v), null, v);
  for (const v of ["2023-02-29", "29.02.1900", "31.04.2024", "2024-13-01", "00.01.2024", "2024-00-10", "0000-01-01", "2024-1-1", "morgen", "12/05/2024"])
    assert.equal(validateDate(v), "Bitte ein gültiges Datum eingeben (TT.MM.JJJJ).", v);
  assert.equal(parseDate("29.02.2024"), "2024-02-29");
  assert.equal(parseDate("5.3.2024"), "2024-03-05");
  assert.equal(parseDate("2023-02-29"), null);
  assert.equal(validateDate("2023-12-31", { min: "2024-01-01" }), "Bitte ein Datum ab dem 01.01.2024 eingeben.");
  assert.equal(validateDate("2024-01-01", { min: "2024-01-01", max: "01.01.2024" }), null);
  assert.equal(validateDate("2025-01-01", { max: "31.12.2024" }), "Bitte ein Datum bis zum 31.12.2024 eingeben.");
  assert.equal(validateDate(""), null);
  assert.throws(() => validateDate("2024-01-01", { min: "gestern" }), /RJ Validierung: min/);
});

test("validate und rules: erste Meldung gewinnt, leere Liste ist gültig, Fabriken binden die Optionen", () => {
  assert.equal(validate("", [rules.required(), rules.email()]), "Dieses Feld ist ein Pflichtfeld.");
  assert.equal(validate("x", [rules.required(), rules.email()]), "Bitte eine gültige E-Mail-Adresse eingeben.");
  assert.equal(validate("a@b.de", [rules.required(), rules.email()]), null);
  assert.equal(validate("x"), null);
  assert.equal(rules.length({ min: 2 })("a"), "Bitte mindestens 2 Zeichen eingeben.");
  assert.equal(rules.number({ max: 1 })("2"), "Bitte eine Zahl von höchstens 1 eingeben.");
  assert.equal(rules.date({ min: "2024-01-01" })("2020-01-01"), "Bitte ein Datum ab dem 01.01.2024 eingeben.");
  assert.ok(Object.isFrozen(rules));
});
