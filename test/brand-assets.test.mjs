// Brand assets (EHS-2375): the logo files in brand/ are byte-identical to their source and exported from the package.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const pkg = JSON.parse(readFileSync(new URL("package.json", root), "utf8"));

// SHA-256 of each file in its source, ehsanrajol/content-studio, taken on 05.12.2026.
// Lockups: studio/public/brand/. Icons: assets/brand/. A mark is never redrawn here; a new version is copied and its hash updated.
const SOURCE = {
  "rj-lockup-ink.svg": "d453a0d86d198abafcca412dc0abcd123688a677d625ab0804c4aa276802a3e6",
  "rj-lockup-white.svg": "50a03035f5543aef75684b722e3f3066e4c3fa36a2b69418f674ee1e843c0b59",
  "rj-icon.svg": "5cf05bdacd358b6820192222736edd18b5426455c15e23c12127c38a99c36308",
  "st-icon.svg": "376dc8eee0006455968a271e8d8ccca12ec7836216b5f9ee2ea522da7db750ec",
  "os-icon.svg": "563ef77876c98613e8666383d2149fcb8cba7e385575b1f555faf15f6f6ea7db",
  "lr-icon.svg": "2c9ae301da0a25fc9b1c82a2ff692a238af49f7af9fe6e6f486d311ecdf6fc25",
};
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

test("brand/ holds exactly the six logo files and standard.json", () => {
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
