// EHS-2360: metadata schema, generator and stale check. Synthetic data only.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { UNDOCUMENTED_EXPORTS, exportToItemId } from "../src/contract.js";
import { loadMeta, outputs, staleFiles, validateItem, writeOutputs } from "../scripts/build.mjs";

const root = new URL("../", import.meta.url);
const pkg = JSON.parse(readFileSync(new URL("package.json", root), "utf8"));
const tokens = JSON.parse(readFileSync(new URL("tokens.json", root), "utf8"));
const items = loadMeta();

test("rejects incomplete metadata", () => {
  const { purpose, since, accessibility, ...rest } = items[0];
  assert.deepEqual(validateItem(rest), [
    'meta item color-dark: missing or empty "purpose"',
    'meta item color-dark: missing or empty "since"',
    'meta item color-dark: missing or empty "accessibility"',
  ]);
  assert.deepEqual(validateItem({ ...items[0], purpose: "  " }), ['meta item color-dark: missing or empty "purpose"']);
  assert.equal(validateItem({})[0], 'meta item (no id): missing or empty "id"');
  assert.ok(validateItem(null).includes('meta item (no id): missing or empty "purpose"'));

  const dir = mkdtempSync(join(tmpdir(), "rj-meta-"));
  writeFileSync(join(dir, "bad.json"), JSON.stringify([{ ...rest, purpose: "x" }]));
  assert.throws(() => loadMeta(pathToFileURL(`${dir}/`)), {
    message: 'meta item color-dark: missing or empty "since"\nmeta item color-dark: missing or empty "accessibility"',
  });
});

test("every token item points to an existing path in tokens.json", () => {
  const list = items.filter((i) => i.kind === "token");
  assert.ok(list.length > 0);
  for (const item of list) {
    const value = item.tokenPath.split(".").reduce((o, k) => o?.[k], tokens);
    assert.equal(typeof value, "object", item.id);
  }
  assert.deepEqual(validateItem({ ...items[0], tokenPath: "color.nope" }), [
    'meta item color-dark: tokenPath "color.nope" not found in tokens.json',
  ]);
});

test("generated files carry package version", () => {
  assert.ok(readFileSync(new URL("ai/index.md", root), "utf8").includes(pkg.version));
  assert.ok(outputs(items, pkg.version)["ai/index.md"].includes(pkg.version));
});

test("check fails on stale output", () => {
  assert.deepEqual(staleFiles(outputs(items, pkg.version)), []);
  const dir = pathToFileURL(`${mkdtempSync(join(tmpdir(), "rj-out-"))}/`);
  const outs = outputs(items, pkg.version);
  assert.equal(staleFiles(outs, dir).length, Object.keys(outs).length);
  writeOutputs(outs, dir);
  assert.deepEqual(staleFiles(outs, dir), []);
  appendFileSync(new URL("ai/tokens.md", dir), "stale\n");
  assert.deepEqual(staleFiles(outs, dir), ["ai/tokens.md"]);
});

test("ai exports resolvable", () => {
  assert.equal(pkg.exports["./ai/*"], "./ai/*");
  assert.ok(pkg.files.includes("ai/"));
});

// EHS-2454: metadata of the form and dialog composites.
const composites = items.filter((i) => i.kind === "composite");
const byId = (id) => composites.find((i) => i.id === id);

test("composites A metadata complete", () => {
  // Entscheidung von EOS: the count moved from 8 to 16 with EHS-2363 (parts A and B together).
  assert.equal(composites.length, 16);
  for (const item of composites) {
    assert.deepEqual(validateItem(item), [], item.id);
    for (const name of ["role", "name", "keyboard"]) assert.ok(item.accessibility[name].trim() !== "", `${item.id} ${name}`);
  }
  assert.equal(new Set(items.map((i) => i.id)).size, items.length);
  for (const id of ["dialog", "confirm-dialog"]) {
    assert.match(byId(id).accessibility.keyboard, /Escape/);
    assert.match(byId(id).accessibility.keyboard, /focus/i);
  }
});

test("dialog states documented", () => {
  for (const id of ["dialog", "confirm-dialog"]) {
    const { states } = byId(id);
    for (const name of ["focus", "error"]) assert.ok(states[name].applies && states[name].notes.trim() !== "", `${id} ${name}`);
    const other = [states.disabled, states.loading].find((s) => s.applies && s.notes.trim() !== "");
    assert.ok(other, `${id} disabled or loading`);
  }
});

test("composites reject incomplete metadata", () => {
  const { keyboard, ...accessibility } = byId("dialog").accessibility;
  assert.deepEqual(validateItem({ ...byId("dialog"), accessibility }), ['meta item dialog: missing or empty "accessibility.keyboard"']);
});

test("composites export coverage", () => {
  const source = readFileSync(new URL("src/composites.js", root), "utf8");
  const ids = [...source.matchAll(/^export function create(\w+)\(/gm)].map((m) => m[1].replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase());
  const wanted = ["required-mark", "field-group", "error-summary", "form", "dialog", "confirm-dialog", "inline-message", "toast"];
  for (const id of wanted) {
    assert.ok(ids.includes(id), `export for ${id}`);
    assert.ok(byId(id), `item for ${id}`);
  }
});

// EHS-2364: completeness of exports against metadata (fail closed).
const createExports = (file) =>
  [...readFileSync(new URL(`src/${file}`, root), "utf8").matchAll(/^export (?:async )?(?:function|const) (create\w+)/gm)].map((m) => m[1]);
const missingMeta = (names, list) => names.filter((n) => !UNDOCUMENTED_EXPORTS.includes(n) && !list.some((i) => i.id === exportToItemId(n)));

test("every exported component has metadata", () => {
  const names = [...createExports("components.js"), ...createExports("composites.js")];
  assert.ok(names.length > 0);
  assert.deepEqual(missingMeta(names, items), [], "create* export without metadata item");
  // A listed gap that gained an item must leave the list, so the list cannot go stale.
  const stale = UNDOCUMENTED_EXPORTS.filter((n) => !names.includes(n) || items.some((i) => i.id === exportToItemId(n)));
  assert.deepEqual(stale, []);
});

test("missing metadata fails", () => {
  const names = createExports("composites.js");
  const without = items.filter((i) => i.id !== "dialog");
  assert.deepEqual(missingMeta(names, without), ["createDialog"]);
  assert.deepEqual(missingMeta(["createUnknownThing"], items), ["createUnknownThing"]);
});

// EHS-2361: metadata of the 12 components in components.js, one file per item in meta/components/.
const componentIds = ["spinner", "button", "icon-button", "link", "field", "choice", "switch", "badge", "status", "avatar", "divider", "tooltip"];
const components = items.filter((i) => i.kind === "component");
const componentById = (id) => components.find((i) => i.id === id);
// Reads the allowed values of a prop written as "name (one of a, b, c; default x)".
const oneOf = (id, prop) => {
  const entry = componentById(id).api.props.find((p) => p.startsWith(`${prop} (one of `));
  assert.ok(entry, `${id} ${prop}`);
  return entry.match(/\(one of ([^;)]+)/)[1].split(", ");
};

test("components metadata complete", () => {
  assert.deepEqual(components.map((i) => i.id).sort(), [...componentIds].sort());
  const outs = outputs(items, pkg.version);
  for (const id of componentIds) {
    assert.deepEqual(validateItem(componentById(id)), [], id);
    assert.equal(componentById(id).since, "1.3.0", id);
    assert.ok(readFileSync(new URL(`meta/components/${id}.json`, root), "utf8").includes(`"id": "${id}"`), `file for ${id}`);
    for (const file of ["docs/reference/components.md", "ai/components.md"]) assert.ok(outs[file].includes(`## ${id}\n`), `${file} ${id}`);
  }
  const names = createExports("components.js");
  assert.deepEqual(names.map(exportToItemId).sort(), [...componentIds].sort());
  const { purpose, ...incomplete } = componentById("button");
  assert.deepEqual(validateItem(incomplete), ['meta item button: missing or empty "purpose"']);
});

test("component props match source", async () => {
  const { BUTTON_VARIANTS, SIZES, TONES, INPUT_TYPES } = await import("../src/components.js");
  for (const id of ["button", "icon-button"]) {
    assert.deepEqual(oneOf(id, "variant"), [...BUTTON_VARIANTS], `${id} variant`);
    assert.deepEqual(oneOf(id, "size"), [...SIZES], `${id} size`);
  }
  assert.deepEqual(oneOf("badge", "tone"), [...TONES]);
  // Status has no neutral tone (STATUS_TONES in components.js is not exported).
  assert.deepEqual(oneOf("status", "tone"), TONES.filter((t) => t !== "neutral"));
  assert.deepEqual(oneOf("field", "type"), [...INPUT_TYPES]);
  assert.deepEqual(oneOf("button", "type"), ["button", "submit", "reset"]);
  assert.deepEqual(oneOf("field", "kind"), ["input", "textarea", "select"]);
  assert.deepEqual(oneOf("choice", "kind"), ["checkbox", "radio"]);
  assert.deepEqual(oneOf("divider", "orientation"), ["horizontal", "vertical"]);
});

test("components stale check", () => {
  const outs = outputs(items, pkg.version);
  const files = ["docs/reference/components.md", "ai/components.md"];
  assert.ok(files.every((f) => f in outs));
  assert.deepEqual(staleFiles(outs).filter((f) => files.includes(f)), []);
  const dir = pathToFileURL(`${mkdtempSync(join(tmpdir(), "rj-cmp-"))}/`);
  writeOutputs(outs, dir);
  assert.deepEqual(staleFiles(outs, dir), []);
  appendFileSync(new URL("ai/components.md", dir), "stale\n");
  assert.deepEqual(staleFiles(outs, dir), ["ai/components.md"]);
  assert.ok(readFileSync(new URL("ai/index.md", root), "utf8").includes("components.md"));
});

// EHS-2363: metadata of toaster, table, card, tabs, menu and the states, one file per item in meta/composites/.
const partB = ["toaster", "table", "card", "tabs", "menu", "skeleton", "empty-state", "error-state"];

test("composites B metadata complete", () => {
  for (const id of partB) {
    assert.ok(byId(id), `item for ${id}`);
    assert.deepEqual(validateItem(byId(id)), [], id);
    assert.ok(readFileSync(new URL(`meta/composites/${id}.json`, root), "utf8").includes(`"id": "${id}"`), `file for ${id}`);
  }
  const source = readFileSync(new URL("src/composites.js", root), "utf8");
  const exported = [...source.matchAll(/^export function create(\w+)\(/gm)].map((m) => m[1].replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase());
  for (const id of partB) assert.ok(exported.includes(id), `export for ${id}`);
  const outs = outputs(items, pkg.version);
  for (const id of partB) for (const file of ["docs/reference/composites.md", "ai/composites.md"]) assert.ok(outs[file].includes(`## ${id}\n`), `${file} ${id}`);
});

test("tabs and menu keyboard documented", () => {
  assert.match(byId("tabs").accessibility.keyboard, /Arrow(Right|Left)/);
  assert.match(byId("tabs").accessibility.keyboard, /Home/);
  assert.match(byId("menu").accessibility.keyboard, /Arrow(Down|Up)/);
  assert.match(byId("menu").accessibility.keyboard, /Escape/);
});

test("composites stale check", () => {
  const outs = outputs(items, pkg.version);
  const files = ["docs/reference/composites.md", "ai/composites.md"];
  assert.ok(files.every((f) => f in outs));
  assert.deepEqual(staleFiles(outs), []);
  const dir = pathToFileURL(`${mkdtempSync(join(tmpdir(), "rj-comp-"))}/`);
  assert.deepEqual(staleFiles(outs, dir).filter((f) => files.includes(f)), files);
  writeOutputs(outs, dir);
  assert.deepEqual(staleFiles(outs, dir), []);
  for (const f of files) appendFileSync(new URL(f, dir), "stale\n");
  assert.deepEqual(staleFiles(outs, dir), ["docs/reference/composites.md", "ai/composites.md"]);
  writeOutputs(outs, dir);
  assert.deepEqual(staleFiles(outs, dir), []);
  const index = readFileSync(new URL("ai/index.md", root), "utf8");
  assert.ok(index.includes("composites.md") && index.includes(pkg.version));
  assert.ok(!outs["ai/composites.md"].includes("Source: \n"));
});
