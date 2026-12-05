// Shared texts since 1.5.0: completeness, unknown key, language fallback.
import { test } from "node:test";
import assert from "node:assert/strict";
import { keys, messages, t } from "../src/i18n.js";

test("every key has de and en", () => {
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

test("unknown key", () => {
  assert.equal(t("does.not.exist", "de"), "⟦does.not.exist⟧");
  assert.equal(t("does.not.exist", "en"), "⟦does.not.exist⟧");
  for (const key of ["toString", "__proto__", "", undefined, null, 5]) {
    assert.doesNotThrow(() => t(key, "de"));
    assert.notEqual(t(key, "de"), "");
  }
});

test("unknown language", () => {
  for (const lang of ["fr", "", undefined, null, "toString"]) assert.equal(t("common.save", lang), "Speichern");
  assert.equal(t("common.save"), "Speichern");
});

test("i18n de table keeps german translations and unknown key returns ⟦key⟧", () => {
  assert.deepEqual(messages.de, {
    "common.save": "Speichern",
    "common.cancel": "Abbrechen",
    "common.delete": "Löschen",
    "common.error": "Es ist ein Fehler aufgetreten.",
    "common.empty": "Keine Einträge vorhanden.",
    "common.loading": "Wird geladen …",
  });
  for (const lang of ["de", "en"]) assert.equal(t("unknown.key", lang), "⟦unknown.key⟧");
});
