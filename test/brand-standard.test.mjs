// Brand standard (EHS-2456): brand/standard.json is the machine readable standard with one status per variant.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const standard = JSON.parse(read("brand/standard.json"));
const pkg = JSON.parse(read("package.json"));
const STATUS = ["approved", "proposed", "open"];

// Every { status } leaf of the variants tree, with its path.
function statuses(node, path = "variants") {
  if (typeof node.status === "string") return [[path, node.status]];
  return Object.entries(node).flatMap(([key, child]) => statuses(child, `${path}.${key}`));
}

test("standard.json has every named field", () => {
  for (const key of ["version", "colors", "fonts", "radius", "headlineWeight", "headlineTracking", "typeRoles", "assets", "variants"]) {
    assert.ok(key in standard, key);
  }
  for (const key of ["accent", "ink", "muted", "canvas", "paper", "line", "dim", "onAccent", "onPhoto", "cover"]) assert.ok(key in standard.colors, key);
  assert.deepEqual(Object.keys(standard.colors.cover), ["base", "highlight"]);
  assert.deepEqual(standard.fonts.weights, [400, 500, 600]);
  assert.equal(standard.fonts.family, "Jost");
  assert.ok(standard.fonts.display);
  assert.equal(standard.radius, 0);
  assert.equal(standard.headlineWeight, 500);
  assert.equal(standard.headlineTracking, -0.035);
  assert.deepEqual(Object.keys(standard.typeRoles), ["display-xl", "display-l", "heading-xl", "heading-l", "heading-m", "lead", "body", "small", "label"]);
  assert.deepEqual(Object.keys(standard.assets.lockup), ["ink", "white"]);
  assert.deepEqual(Object.keys(standard.assets.appIcons), ["RJ.", "ST.", "OS.", "LR.", "SY."]);
});

test("colours are valid hex values and the accent is #192BC2", () => {
  const hexes = [...Object.entries(standard.colors).filter(([key]) => key !== "cover"), ...Object.entries(standard.colors.cover)];
  for (const [key, value] of hexes) assert.match(value, /^#[0-9A-F]{6}$/i, key);
  assert.equal(standard.colors.accent.toUpperCase(), "#192BC2");
  assert.equal(standard.colors.accent.toLowerCase(), JSON.parse(read("tokens.json")).color.light.accent);
});

test("assets point to existing files", () => {
  const files = [...Object.values(standard.assets.lockup), ...Object.values(standard.assets.appIcons)];
  for (const file of files) assert.ok(existsSync(new URL(file, root)), file);
});

test("every variant has exactly one allowed status", () => {
  const found = statuses(standard.variants);
  assert.deepEqual(found.map(([path]) => path), [
    "variants.grounds.light", "variants.grounds.dark", "variants.grounds.accent", "variants.grounds.photo", "variants.grounds.night",
    "variants.pattern", "variants.banners.linkedin-cover", "variants.banners.x-header", "variants.banners.github-social", "variants.banners.other",
  ]);
  for (const [path, status] of found) assert.ok(STATUS.includes(status), `${path}: ${status}`);
});

test("owner decisions of 06.12.2026: grounds, pattern and the three banners are approved, night only for the cover", () => {
  for (const [path, status] of statuses(standard.variants)) {
    if (path === "variants.banners.other") assert.equal(status, "open", path);
    else assert.equal(status, "approved", path);
  }
  assert.equal(standard.variants.grounds.night.use, "LinkedIn cover only");
  assert.equal(standard.variants.pattern.stressScale, 2);
  assert.deepEqual(standard.variants.banners["x-header"].size, [1500, 500]);
  assert.equal(standard.colors.line.toLowerCase(), JSON.parse(read("tokens.json")).color.light.border);
  assert.deepEqual(standard.clearspace.minPrint, { lockup: "10mm", appIcon: "6mm" });
  assert.equal(standard.print.accent.pantone, "2736 C");
});

test("the file is reachable through the package exports", () => {
  assert.equal(pkg.exports["./brand/*"], "./brand/*");
  assert.ok(pkg.files.includes("brand/"));
});

test("docs/brand records Jost over Inter and lists the 15 areas with status", () => {
  const readme = read("docs/brand/README.md");
  assert.match(readme, /Inter against Jost[^\n]*Jost/);
  assert.equal([...readme.matchAll(/^\| \d+ \| .+ \| \[\d\d-[^\]]+\]\([^)]+\) \| `[^`]+` \|$/gm)].length, 15);
  assert.ok(readme.includes("brand/standard.json"));
});

test("owner decision of 07.12.2026: website type values in standard.json match the website table of area 5", () => {
  const doc = read("docs/brand/05-typeface-hierarchy.md");
  const table = doc.slice(doc.indexOf("### Website"), doc.indexOf("### Apps"));
  const rows = Object.fromEntries([...table.matchAll(/^\| `([a-z-]+)` \| ([^|]+) \|/gm)].map(([, role, size]) => [role, size.trim()]));
  const plain = (value) => value.replace(/`/g, "").replace(/ px/, "px").replace(/, uppercase$/, "");
  for (const [role, values] of Object.entries(standard.typeRoles)) assert.equal(values.website, plain(rows[role]), role);
  assert.equal(standard.typeRoles["display-xl"].website, "clamp(44px, 9vw, 130px)");
  assert.equal(standard.typeRoles["heading-l"].website, standard.typeRoles["heading-l"].size);
  const tokens = JSON.parse(read("tokens.json")).foundation["type-size"];
  assert.equal(standard.typeRoles["display-xl"].size, tokens["display-xl"], "the token itself is unchanged");
});
