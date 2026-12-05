import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AREAS, CONTRACT_VERSION, SEVERITIES, TARGETS, contract, getRule, getRules, rules } from "../src/contract.js";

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
