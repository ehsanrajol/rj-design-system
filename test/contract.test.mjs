import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AREAS, CONTRACT_VERSION, SEVERITIES, TARGETS, UNDOCUMENTED_EXPORTS, contract, exportToItemId, getRule, getRules, itemIds, rules } from "../src/contract.js";
import { loadMeta } from "../scripts/build.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const tokens = JSON.parse(read("tokens.json"));
const pkg = JSON.parse(read("package.json"));

test("Vertragsversion entspricht der Paketversion", () => {
  assert.equal(CONTRACT_VERSION, pkg.version);
  assert.equal(contract.version, pkg.version);
});

test("Regeln decken alle sechs Bereiche ab", () => {
  for (const area of AREAS) assert.ok(getRules({ area }).length > 0, area);
});

test("IDs sind eindeutig und stabil formatiert; Felder sind gültig", () => {
  assert.equal(new Set(rules.map((r) => r.id)).size, rules.length);
  for (const r of rules) {
    assert.match(r.id, /^RJ-[A-Z0-9]+-\d{3}$/);
    assert.ok(AREAS.includes(r.area), r.id);
    assert.ok(SEVERITIES.includes(r.severity), r.id);
    assert.ok(r.appliesTo.length > 0 && r.appliesTo.every((x) => TARGETS.includes(x)), r.id);
    assert.ok(/^[\x20-\x7e]+$/.test(r.statement), `${r.id}: English ASCII statement`);
  }
});

test("Jeder Bezug zeigt auf ein vorhandenes Token oder einen Export", async () => {
  for (const r of rules) {
    if (r.ref.tokens) {
      const found = r.ref.tokens.split(".").reduce((o, k) => (o == null ? o : o[k]), tokens);
      assert.notEqual(found, undefined, `${r.id}: ${r.ref.tokens}`);
    } else {
      assert.ok(pkg.exports[`./${r.ref.export}`], `${r.id}: export ${r.ref.export}`);
      const mod = await import(`../src/${r.ref.export}`);
      assert.ok(r.ref.name in mod, `${r.id}: ${r.ref.name}`);
    }
  }
});

// EHS-2364: component refs resolve against the metadata items instead of an own list.
test("contract refs resolve against metadata", () => {
  const ids = itemIds(loadMeta());
  for (const r of rules) {
    const name = r.ref.name;
    if (!/^create/.test(name ?? "")) continue;
    if (UNDOCUMENTED_EXPORTS.includes(name)) continue;
    assert.ok(ids.includes(exportToItemId(name)), `${r.id}: no metadata item for ${name}`);
  }
  assert.equal(exportToItemId("createConfirmDialog"), "confirm-dialog");
  assert.ok(!ids.includes(exportToItemId("createNope")));
});

test("stale CONTRACT_VERSION fails against package.json and ai/index.md", () => {
  assert.ok(read("ai/index.md").includes(CONTRACT_VERSION));
  assert.notEqual(CONTRACT_VERSION, "0.0.0");
  const stale = (version) => version !== pkg.version || !read("ai/index.md").includes(version);
  assert.equal(stale(CONTRACT_VERSION), false);
  assert.equal(stale("0.0.0"), true);
});

test("Der Vertrag ist als Paketexport erreichbar und unveränderlich", () => {
  assert.equal(pkg.exports["./contract.js"], "./src/contract.js");
  assert.ok(Object.isFrozen(rules) && Object.isFrozen(rules[0]));
});

test("Abfragen filtern und werfen bei unbekannten Werten nicht", () => {
  assert.equal(getRule("RJ-TOK-004").severity, "error");
  assert.equal(getRule("RJ-NOPE-001"), undefined);
  assert.deepEqual(getRules({ area: "unknown" }), []);
  assert.ok(getRules({ target: "app-shell" }).every((r) => r.appliesTo.includes("app-shell")));
});
