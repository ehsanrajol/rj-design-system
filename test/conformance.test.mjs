import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  DISCLAIMER, checkApiUsage, checkInteractions, checkMarkup, checkSnapshot, checkTokens, checkWriting,
  createReport, formatReport, installedVersion,
} from "../src/conformance.js";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const ids = (findings) => findings.map((f) => f.ruleId);

test("Positive Fixtures: saubere Eingaben liefern keine Befunde", async () => {
  assert.deepEqual(checkTokens(".a { color: var(--text); border-radius: var(--radius); font-weight: 500; }\n.b { border-radius: 0; }", { file: "a.css" }), []);
  assert.deepEqual(checkApiUsage('createButton({ variant: "primary", size: "md" });\ncreateIconButton({ label: "Close", icon: "x" });', { file: "a.js" }), []);
  assert.deepEqual(checkMarkup('<button aria-label="Schließen"><svg></svg></button><button>Speichern</button>', { file: "a.html", route: "/" }), []);
  assert.deepEqual(checkWriting([
    { text: "Speichern", kind: "button" },
    { text: "Die Datei ist größer als 5 MB. Bitte wählen Sie eine kleinere Datei.", kind: "error" },
  ]), []);
  assert.deepEqual(checkSnapshot({ ruleId: "RJ-TOK-001", name: "home", baseline: "<p>a</p>", actual: "<p>a</p>" }), []);
  assert.deepEqual(await checkInteractions([{ name: "ok", ruleId: "RJ-STA-002", run: () => {} }]), []);
});

test("Negative Fixtures: jede Prüfung meldet die erwartete Regel-ID mit Datei und Zeile", () => {
  const css = ".a { color: #fff;\n  border-radius: 4px; font-weight: 700; }";
  const t = checkTokens(css, { file: "bad.css" });
  assert.deepEqual(ids(t), ["RJ-TOK-001", "RJ-TOK-004", "RJ-TOK-003"]);
  assert.deepEqual(t.map((f) => f.line), [1, 2, 2]);
  assert.ok(t.every((f) => f.file === "bad.css"));

  const api = checkApiUsage('createButton({ variant: "huge" });\ncreateWidget({});\ncreateIconButton({ icon: "x" });\ncreateOld({});', {
    file: "bad.js", deprecated: { createOld: "createButton" },
  });
  assert.deepEqual(ids(api).sort(), ["RJ-A11Y-003", "RJ-API-001", "RJ-API-004", "RJ-API-004"]);
  assert.ok(api.some((f) => f.message.includes("deprecated") && f.line === 4));

  const m = checkMarkup("<main><button><svg></svg></button></main>", { file: "p.html", route: "/settings" });
  assert.deepEqual(ids(m), ["RJ-A11Y-003"]);
  assert.equal(m[0].route, "/settings");

  assert.deepEqual(ids(checkSnapshot({ ruleId: "RJ-TOK-001", name: "x", baseline: "a", actual: "b" })), ["RJ-TOK-001"]);
  assert.equal(checkSnapshot({ ruleId: "RJ-TOK-001", name: "x", actual: "b" }).length, 1);
});

test("Interaktionen: Fehler und asynchrone Ablehnung werden zu Befunden", async () => {
  const f = await checkInteractions([
    { name: "sync", ruleId: "RJ-STA-002", run() { throw new Error("focus lost"); }, route: "/a" },
    { name: "async", ruleId: "RJ-PAT-003", run: async () => { throw new Error("no dialog"); } },
  ]);
  assert.deepEqual(ids(f), ["RJ-STA-002", "RJ-PAT-003"]);
  assert.match(f[0].message, /focus lost/);
});

test("UX-Writing: Sprache und freigegebene Begriffe", () => {
  const de = checkWriting([
    { text: "Gib deine E-Mail-Adresse ein." },
    { text: "OK", kind: "button" },
    { text: "Fehler 413.", kind: "error" },
    { text: "Der User wurde angelegt." },
    { text: "⟦fehlt⟧" },
  ]);
  assert.deepEqual(ids(de), ["RJ-UXW-002", "RJ-UXW-002", "RJ-UXW-002", "RJ-UXW-001", "RJ-UXW-001"]);
  // Englisch kennt keine deutsche Anrede; "du" ist dort kein Befund.
  assert.deepEqual(checkWriting([{ text: "Say du to the user." }], { locale: "en-GB" }), []);
  // Eigene Terminologie je Sprache; "Userin" ist kein ganzes Wort.
  const own = { de: [{ avoid: "Account", use: "Konto" }] };
  assert.deepEqual(ids(checkWriting([{ text: "Ihr Account" }, { text: "Userin" }], { terminology: own })), ["RJ-UXW-001"]);
  // Unbekannte Sprache: ehrlicher Hinweis statt stiller Freigabe.
  const fr = checkWriting([{ text: "Bonjour" }], { locale: "fr" });
  assert.equal(fr.length, 1);
  assert.match(fr[0].message, /not checked/);
});

test("Unbekannte Regel-ID wirft", () => {
  assert.throws(() => checkSnapshot({ ruleId: "RJ-NOPE-001", name: "x", baseline: "a", actual: "b" }), TypeError);
});

test("Bericht: Paketversion, Regel-ID, Datei/Route, deterministische Reihenfolge, Hinweis", () => {
  assert.equal(installedVersion(), pkg.version);
  const findings = [
    ...checkMarkup("<button></button>", { file: "b.html", route: "/b" }),
    ...checkTokens("a { color: #000; }", { file: "a.css" }),
    ...checkWriting([{ text: "Gib deine Adresse ein." }], { locale: "de" }),
  ];
  const r = createReport(findings);
  assert.equal(r.packageVersion, pkg.version);
  assert.equal(r.ok, false);
  assert.deepEqual(r.summary, { error: 2, warning: 1 });
  assert.deepEqual(createReport([...findings].reverse()).findings, r.findings);
  assert.ok(r.findings.every((f) => /^RJ-/.test(f.ruleId) && f.severity));
  const text = formatReport(r);
  assert.match(text, /a\.css:1 RJ-TOK-001 error/);
  assert.match(text, /b\.html:1 \[\/b\] RJ-A11Y-003/);
  assert.match(text, new RegExp(pkg.version.replace(/\./g, "\\.")));
  assert.equal(r.disclaimer, DISCLAIMER);
  assert.ok(Object.isFrozen(r));
  assert.equal(createReport([], { packageVersion: "0.0.0" }).ok, true);
});

test("Eigene Paketquellen bestehen die statischen Prüfungen", () => {
  // Entscheidung von EOS: app-shell.css hat bewusst ein rundes Element (border-radius: 50%, Zeile 38); es bleibt unverändert und ist hier ausgenommen.
  for (const f of ["components.css", "composites.css", "layout.css"]) {
    const css = readFileSync(new URL(`../src/${f}`, import.meta.url), "utf8");
    assert.deepEqual(checkTokens(css, { file: f }).filter((x) => x.ruleId === "RJ-TOK-004"), [], f);
  }
});

test("Paketexport vorhanden", () => {
  assert.equal(pkg.exports["./conformance.js"], "./src/conformance.js");
});
