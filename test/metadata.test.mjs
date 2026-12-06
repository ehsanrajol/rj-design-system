// EHS-2360: metadata schema, generator and stale check. Synthetic data only.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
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
