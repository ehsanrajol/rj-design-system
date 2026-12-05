// Motion standard in the package (EHS-2414): tokens, Dialog and Toast (P2), loops, the RJ-TOK-001 motion check, example page and browser projects.
// Entscheidung von EOS: All values and texts are synthetic; docs/motion.md is the approved standard and is only read, never changed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as cx from "../src/composites.js";
import { checkTokens } from "../src/conformance.js";
import { FakeDocument } from "./fake-dom.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const tokens = JSON.parse(read("tokens.json"));
const strip = (css) => css.replace(/\/\*[\s\S]*?\*\//g, "");
const motionFindings = (css) => checkTokens(css, { file: "x.css" }).filter((f) => /duration|curve|distance/.test(f.message));
const deferred = () => {
  let resolve;
  const promise = new Promise((r) => { resolve = r; });
  return { promise, resolve };
};
const settle = () => new Promise((r) => setImmediate(r));

// Every token of the standard: name, path in tokens.json and value.
const MOTION_TOKENS = [
  ["duration-slow", ["duration", "slow"], "320ms"],
  ["duration-stage", ["duration", "stage"], "600ms"],
  ["easing-out", ["easing", "out"], "cubic-bezier(.2, .65, .3, 1)"],
  ["easing-in-out", ["easing", "in-out"], "cubic-bezier(.65, 0, .35, 1)"],
  ["distance-small", ["distance", "small"], "4px"],
  ["distance-medium", ["distance", "medium"], "12px"],
  ["distance-large", ["distance", "large"], "24px"],
  ["stagger", ["stagger"], "50ms"],
  ["blur", ["blur"], "6px"],
  ["wait-threshold", ["wait-threshold"], "150ms"],
  ["loop-spinner", ["loop-spinner"], "800ms linear"],
  ["loop-skeleton", ["loop-skeleton"], "1.4s ease-in-out"],
];

test("tokens: every motion token exists in tokens.json and, exactly once, in tokens.css", () => {
  const css = read("tokens.css");
  for (const [name, path, value] of MOTION_TOKENS) {
    assert.equal(path.reduce((o, k) => o[k], tokens.foundation), value, `${name} in tokens.json`);
    assert.equal(css.split(`  --${name}: ${value};\n`).length - 1, 1, `${name} in tokens.css`);
  }
  assert.equal(tokens.foundation.duration.fast, "120ms");
  assert.equal(tokens.foundation.duration.normal, "200ms");
});

test("tokens: no bounce, no overshoot, no elastic curve", () => {
  for (const curve of Object.values(tokens.foundation.easing)) {
    const [, y1, , y2] = curve.match(/cubic-bezier\(([^)]+)\)/)[1].split(",").map(Number);
    assert.ok(y1 >= 0 && y1 <= 1 && y2 >= 0 && y2 <= 1, curve);
  }
});

// ---- Dialog and Toast (P2) -------------------------------------------------------------------------------------------------------

test("Dialog: without a running animation it hides at once (reduced motion, no stylesheet)", () => {
  const dialog = cx.createDialog({ id: "d1", title: "Title", content: "Text" }, { document: new FakeDocument() });
  dialog.open();
  assert.equal(dialog.element.hasAttribute("hidden"), false);
  dialog.close();
  assert.equal(dialog.element.hasAttribute("hidden"), true);
  assert.equal(dialog.element.hasAttribute("data-leaving"), false);
});

test("Dialog: with a running animation the leave runs first, then it hides; open() interrupts the leave", async () => {
  const dialog = cx.createDialog({ id: "d2", title: "Title", content: "Text" }, { document: new FakeDocument() });
  const leave = deferred();
  dialog.element.getAnimations = () => [{ finished: leave.promise }];
  dialog.open();
  dialog.close();
  assert.equal(dialog.isOpen, false, "state changes at once");
  assert.equal(dialog.element.hasAttribute("data-leaving"), true);
  assert.equal(dialog.element.hasAttribute("hidden"), false, "still visible while it leaves");
  leave.resolve();
  await settle();
  assert.equal(dialog.element.hasAttribute("hidden"), true);
  assert.equal(dialog.element.hasAttribute("data-leaving"), false);

  const again = deferred();
  dialog.element.getAnimations = () => [{ finished: again.promise }];
  dialog.open();
  dialog.close();
  dialog.open();
  again.resolve();
  await settle();
  assert.equal(dialog.element.hasAttribute("hidden"), false, "a click during the movement counts");
  assert.equal(dialog.element.hasAttribute("data-leaving"), false);
  assert.equal(dialog.isOpen, true);
});

test("Toast: without a running animation it is removed at once; with one it leaves first and onClose runs at once", async () => {
  let closed = 0;
  const o = { document: new FakeDocument() };
  const instant = cx.createToast({ tone: "info", message: "Saved", duration: 0 }, o);
  instant.close();
  assert.equal(instant.element.removed, true);

  const toast = cx.createToast({ tone: "info", message: "Saved", duration: 0, onClose: () => { closed++; } }, o);
  const leave = deferred();
  toast.element.getAnimations = () => [{ finished: leave.promise }];
  toast.close();
  assert.equal(closed, 1);
  assert.equal(toast.element.hasAttribute("data-leaving"), true);
  assert.equal(toast.element.removed, undefined, "still on screen while it leaves");
  leave.resolve();
  await settle();
  assert.equal(toast.element.removed, true);
});

test("CSS: Dialog and Toast enter in duration-normal with a fade and a rise of distance-small, and leave in duration-fast with a fade", () => {
  const css = strip(read("src/composites.css"));
  assert.match(css, /@keyframes rj-surface-in \{ from \{ opacity: 0; transform: translateY\(var\(--distance-small\)\); \} \}/);
  assert.match(css, /\.rj-dialog, \.rj-toast \{ animation: rj-surface-in var\(--duration-normal\) var\(--easing-out\)/);
  assert.match(css, /\.rj-overlay \{ animation: rj-fade-in var\(--duration-normal\) var\(--easing-out\)/);
  assert.match(css, /@keyframes rj-surface-out \{ to \{ opacity: 0; \} \}/);
  assert.match(css, /\.rj-overlay\[data-leaving\], \.rj-toast\[data-leaving\] \{ animation: rj-surface-out var\(--duration-fast\) var\(--easing-out\)/);
  assert.doesNotMatch(css.match(/@keyframes rj-surface-out[^\n]*/)[0], /transform/, "the leave is a fade only");
});

test("CSS: with prefers-reduced-motion: reduce Dialog, Toast, their leave and the skeleton have no animation", () => {
  const css = strip(read("src/composites.css"));
  const block = css.slice(css.lastIndexOf("@media (prefers-reduced-motion: reduce)"));
  for (const selector of [".rj-skeleton__line", ".rj-overlay", ".rj-dialog", ".rj-toast", ".rj-overlay[data-leaving]", ".rj-toast[data-leaving]"])
    assert.ok(block.split("{")[1].split(",").map((s) => s.trim()).includes(selector), selector);
  assert.match(block, /animation: none;/);
});

test("CSS: spinner and skeleton use the loop tokens; every transition has a duration token and a curve token", () => {
  assert.match(read("src/components.css"), /animation: rj-spin var\(--loop-spinner\) infinite;/);
  assert.match(read("src/composites.css"), /animation: rj-pulse var\(--loop-skeleton\) infinite;/);
  for (const file of ["src/components.css", "src/composites.css", "src/layout.css", "src/app-shell.css"]) {
    for (const [, value] of strip(read(file)).matchAll(/\btransition\s*:\s*([^;}]+)/g)) {
      if (value.trim() === "none") continue;
      for (const part of value.split(/,(?![^(]*\))/)) {
        assert.match(part, /var\(--duration-(?:fast|normal|slow|stage)\)/, `${file}: ${part}`);
        assert.match(part, /var\(--easing-(?:out|in-out)\)/, `${file}: ${part}`);
      }
    }
  }
});

// ---- Checker (RJ-TOK-001) -------------------------------------------------------------------------------------------------------

test("checker: a duration, a curve, a delay and a distance written by hand are flagged with rule, file and line", () => {
  const css = [
    ".a { transition: opacity 200ms; }",
    ".b { animation: x 1s ease-in infinite; }",
    ".c { transition: opacity var(--duration-fast) cubic-bezier(.2, .65, .3, 1); }",
    ".d { animation-delay: 50ms; }",
    "@keyframes k { from { transform: translateY(12px); } }",
  ].join("\n");
  const found = checkTokens(css, { file: "m.css" });
  assert.ok(found.every((f) => f.ruleId === "RJ-TOK-001" && f.severity === "error" && f.file === "m.css"));
  assert.deepEqual(found.map((f) => f.line), [1, 2, 2, 3, 4, 5]);
  assert.match(found[0].message, /duration or delay in "transition"/);
  assert.match(found[1].message, /duration or delay in "animation"/);
  assert.match(found[2].message, /curve in "animation"/);
  assert.match(found[3].message, /curve in "transition"/);
  assert.match(found[4].message, /duration or delay in "animation-delay"/);
  assert.match(found[5].message, /distance in "transform"/);
});

test("checker: motion that uses tokens, none, a zero time or a position at rest is clean", () => {
  const css = [
    ".a { transition: opacity var(--duration-fast) var(--easing-out); animation: rj-spin var(--loop-spinner) infinite; }",
    ".b { transition: none; animation: none; animation-delay: 0s; transform: translateX(20px); }",
    ".c { animation-delay: calc(var(--stagger) * var(--step)); }",
    "@keyframes k { from { opacity: 0; transform: translateY(var(--distance-small)); } to { transform: rotate(360deg) translateX(0); } }",
  ].join("\n");
  assert.deepEqual(checkTokens(css, { file: "ok.css" }), []);
});

test("checker: the package stylesheets and the example page write no motion by hand", () => {
  for (const file of ["src/components.css", "src/composites.css", "src/layout.css", "src/app-shell.css"])
    assert.deepEqual(motionFindings(read(file)), [], file);
  const style = read("examples/motion/index.html").match(/<style>([\s\S]*?)<\/style>/)[1];
  assert.deepEqual(motionFindings(style), []);
});

// ---- Example page and browser projects -----------------------------------------------------------------------------------------

test("example page: shows P1 to P6 and S1 to S4 and is English", () => {
  const page = read("examples/motion/index.html");
  for (const id of ["P1", "P2", "P3", "P4", "P5", "P6", "S1", "S2", "S3", "S4"]) assert.ok(page.includes(`data-pattern="${id}"`), id);
  assert.match(page, /<html lang="en"/);
  assert.match(page, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(page, /bounce|overshoot|elastic/i);
});

test("browser: reduced motion stays global, one extra project runs the motion page with motion", () => {
  const config = read("playwright.config.mjs");
  assert.ok(config.includes('reducedMotion: "reduce",'));
  assert.match(config, /name: "chromium-motion"[^\n]*testMatch: "\*\*\/motion\.spec\.mjs"[^\n]*reducedMotion: "no-preference"/);
  assert.match(read("browser/motion.spec.mjs"), /examples\/motion\/index\.html/);
});

test("docs: the component documentation names the motion of Dialog and Toast", () => {
  const readme = read("README.md");
  assert.match(readme, /Motion of Dialog and Toast/);
  assert.match(readme, /duration-normal/);
  assert.match(readme, /duration-fast/);
});
