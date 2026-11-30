// Gemeinsame Texte ab 1.5.0: Vollständigkeit, unbekannter Schlüssel, Sprachfallback.
import { test } from "node:test";
import assert from "node:assert/strict";
import { keys, messages, t } from "../src/i18n.js";

test("jeder Schlüssel hat de und en", () => {
  assert.ok(keys.length >= 6);
  for (const key of keys) {
    for (const lang of ["de", "en"]) {
      assert.equal(typeof messages[lang][key], "string", `${lang}:${key}`);
      assert.notEqual(messages[lang][key].trim(), "", `${lang}:${key}`);
    }
  }
  assert.deepEqual(Object.keys(messages.en), Object.keys(messages.de));
  assert.equal(t("common.save", "de"), "Speichern");
  assert.equal(t("common.save", "en"), "Save");
});

test("unbekannter Schlüssel", () => {
  assert.equal(t("gibt.es.nicht", "de"), "⟦gibt.es.nicht⟧");
  assert.equal(t("gibt.es.nicht", "en"), "⟦gibt.es.nicht⟧");
  for (const key of ["toString", "__proto__", "", undefined, null, 5]) {
    assert.doesNotThrow(() => t(key, "de"));
    assert.notEqual(t(key, "de"), "");
  }
});

test("unbekannte Sprache", () => {
  for (const lang of ["fr", "", undefined, null, "toString"]) assert.equal(t("common.save", lang), "Speichern");
  assert.equal(t("common.save"), "Speichern");
});
