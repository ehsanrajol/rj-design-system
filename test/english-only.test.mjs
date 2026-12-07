// English-only guard (EHS-2351). Scans the already translated paths for common German words and umlauts.
// Entscheidung von EOS: the scan list grows per part (part 1: README, build script, tokens.css, package.json); docs/, examples/, src/ and test/ join when translated.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { germanLines } from "./german-lines.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

// Translated paths that must stay free of German.
const SCAN = ["README.md", "scripts/build.mjs", "tokens.css", "package.json"];

// Never scanned: the German translation content, the old names in the migration guide, the changelog, CI and the lockfile.
const EXEMPT = ["src/i18n.js", "docs/migration-2.0.md", "CHANGELOG.md", ".github/", "package-lock.json"];

const exempt = (path) => EXEMPT.some((entry) => path === entry || (entry.endsWith("/") && path.startsWith(entry)));

test("no german outside translation content", () => {
  for (const path of SCAN.filter((p) => !exempt(p)))
    assert.deepEqual(germanLines(read(path)), [], `${path}: German text on these lines`);
});

test("detector flags a german sample", () => {
  const sample = "Dieses Beispiel zeigt die Einstellungen und das Konto.\nThis line is English.\nMaße für Größe";
  assert.deepEqual(germanLines(sample), [1, 3]);
  assert.deepEqual(germanLines("Brand tokens and the Jost typeface.\n// Entscheidung von EOS: keep it small."), []);
});

test("translation content is exempt", () => {
  // The de messages exist and count as German for the detector ...
  assert.ok(germanLines(read("src/i18n.js")).length > 0);
  // ... but exempt paths are never part of the scan.
  for (const path of EXEMPT) assert.ok(!SCAN.includes(path), path);
  assert.ok(exempt("src/i18n.js") && exempt(".github/workflows/ci.yml") && exempt("CHANGELOG.md"));
  assert.ok(!exempt("README.md"));
});

test("docs point to the migration guide", () => {
  // The guide itself stays unchanged and exempt; the README links to it for the old names.
  assert.ok(read("README.md").includes("docs/migration-2.0.md"));
  assert.ok(read("docs/migration-2.0.md").length > 0);
});

test("package version is 2.2.0; exports unchanged, plus the additive patterns.js", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.version, "2.2.0");
  // Entscheidung von EOS: EHS-2368 adds the 14 example page exports (./templates/* and ./use-cases/*) after ./react; every earlier key stays in place.
  assert.deepEqual(Object.keys(pkg.exports).filter((k) => !/^\.\/(templates|use-cases)\//.test(k)), [
    "./tokens.css", "./tokens.json", "./fonts.css", "./fonts/*", "./app-shell.js", "./app-shell.css", "./components.js", "./components.css",
    "./composites.js", "./composites.css", "./validation.js", "./icons.js", "./patterns.js", "./i18n.js", "./format.js", "./contract.js", "./conformance.js",
    "./layout.js", "./layout.css", "./react", "./brand/*", "./ai/*", "./package.json",
  ]);
});
