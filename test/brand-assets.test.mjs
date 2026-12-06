// Brand assets (EHS-2375): the logo files in brand/ are byte-identical to their source and exported from the package.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const pkg = JSON.parse(readFileSync(new URL("package.json", root), "utf8"));

// SHA-256 of each file in its source, ehsanrajol/content-studio, taken on 06.12.2026 (icons in Jost 500, SY. for Style, name period 0.13: owner, 06.12.2026).
// Lockups: studio/public/brand/. Icons: assets/brand/. A mark is never redrawn here; a new version is copied and its hash updated.
const SOURCE = {
  "rj-lockup-ink.svg": "ec45424af0797c3e984218e5ed331ec1b9d0e042508ac4f86e93753be3804934",
  "rj-lockup-white.svg": "6c7d858483915902d3ee0f89dfbaf5cbb98eba94e5805ce9aaa76e7e97ffb662",
  "rj-icon.svg": "685296f6e8f653e3cd33323aa135127718d558de1f9ef410064674d34e598c28",
  "st-icon.svg": "e33f377b57a052087e77f86c25df4aae2377b05d505c513a30f4cb79daf1ea98",
  "os-icon.svg": "fc7643c65ffa3f2c5c951af3cf7c1082987abaaf177182d14eaa0366ffee7cbe",
  "lr-icon.svg": "9750d1c78036e2fd94fcb1af6807a13abc7ade5c6322af21453bdd421335beeb",
  "sy-icon.svg": "e21b646f22417add83f28d9184342367a00e5b59cfb82da4447cbed23082c840",
};
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

test("brand/ holds exactly the seven logo files and standard.json", () => {
  // Entscheidung von EOS: standard.json (EHS-2456) must sit in brand/ for the export brand/standard.json; the list allows it, nothing else.
  assert.deepEqual(readdirSync(new URL("brand/", root)).sort(), [...Object.keys(SOURCE), "standard.json"].sort());
});

test("every logo file is byte-identical to its source", () => {
  for (const [name, expected] of Object.entries(SOURCE)) {
    assert.equal(hash(readFileSync(new URL(`brand/${name}`, root))), expected, `${name} differs from its source`);
  }
});

test("a changed file is detected", () => {
  const bytes = readFileSync(new URL("brand/rj-icon.svg", root));
  assert.notEqual(hash(Buffer.concat([bytes, Buffer.from(" ")])), SOURCE["rj-icon.svg"]);
});

test("the package ships and exports the logo files", () => {
  assert.ok(pkg.files.includes("brand/"));
  assert.equal(pkg.exports["./brand/*"], "./brand/*");
});

test("the identity example page uses the files unchanged", () => {
  assert.ok(existsSync(new URL("examples/brand/identity.html", root)));
  const page = readFileSync(new URL("examples/brand/identity.html", root), "utf8");
  for (const name of Object.keys(SOURCE)) assert.ok(page.includes(`../../brand/${name}`), `${name} is not shown on the page`);
  assert.ok(!/<svg[^>]*>\s*<path/.test(page), "the page must not redraw a mark inline");
});
