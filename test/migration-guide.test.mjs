import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const guide = read("docs/migration-2.0.md");

// Exportnamen je Datei aus dem Quelltext lesen.
function exportsOf(source) {
  const names = new Set();
  for (const m of source.matchAll(/^export\s+(?:async\s+)?(?:const|function|let|class)\s+(\w+)/gm)) names.add(m[1]);
  for (const m of source.matchAll(/^export\s*\{([^}]*)\}/gm))
    for (const part of m[1].split(",")) if (part.trim()) names.add(part.trim().split(/\s+as\s+/).pop());
  return names;
}

// Tabelle: "#### src/<datei>" leitet einen Abschnitt ein, jede Zeile "- `alt` → neu".
function tableByFile() {
  const out = new Map();
  let file = null;
  for (const line of guide.split("\n")) {
    const h = line.match(/^#### (src\/\S+\.js)$/);
    if (h) file = h[1];
    else if (/^#{1,4} /.test(line)) file = null;
    const row = line.match(/^- `([^`]+)` → (.+)$/);
    if (file && row) out.set(`${file}#${row[1]}`, row[2].trim());
  }
  return out;
}

test("migration guide lists every public rename", () => {
  const rows = guide.split("\n").filter((l) => l.startsWith("- ") && l.includes("→"));
  assert.ok(rows.length > 0);
  for (const row of rows) assert.match(row, /^- .+ → \S.*$/, `Zeile ist nicht alt → neu: ${row}`);

  const table = tableByFile();
  const files = readdirSync(new URL("src/", root)).filter((f) => f.endsWith(".js"));
  for (const f of files) {
    for (const name of exportsOf(read(`src/${f}`))) {
      const target = table.get(`src/${f}#${name}`);
      assert.ok(target, `Export ${name} aus src/${f} fehlt in der Tabelle`);
      assert.ok(target === "unchanged" || /^`[^`]+`/.test(target), `Eintrag ${name} ist weder unchanged noch eine Umbenennung`);
    }
  }
});

test("guide has before/after for react, vanilla and static html", () => {
  const before = (name) => new RegExp(`^### ${name}\\s*$[\\s\\S]*?Before[\\s\\S]*?After`, "m");
  for (const name of ["React", "Vanilla", "Static HTML"]) assert.match(guide, before(name), `Abschnitt ${name} fehlt`);
});

test("changelog has 2.0.0 entry", () => {
  const log = read("CHANGELOG.md");
  assert.match(log, /^## 2\.0\.0\b/m);
  assert.match(log, /docs\/migration-2\.0\.md/);
});
