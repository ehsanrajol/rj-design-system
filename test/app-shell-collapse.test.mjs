// Collapsible sidebar (2.4.0): toggle with aria-expanded, state across update() and pages (storageKey), no toggle without the option.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createAppShell, validateConfig } from "../src/app-shell.js";
import { doc, FakeNode } from "./fake-dom.mjs";
import { checkTokens } from "../src/conformance.js";

const items = [{ key: "a", label: "Posts", href: "/a", icon: "board" }, { key: "b", label: "Ideas", href: "/b" }];
const memory = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m }; };
const make = (over = {}, storage = null) => createAppShell({ items, active: "a", onSignOut() {}, collapsible: true, ...over }, { document: doc, storage });
const toggle = (shell) => shell.element.find((n) => n.attrs["data-part"] === "collapse");

test("without collapsible: no toggle, never collapsed", () => {
  const shell = createAppShell({ items, onSignOut() {} }, { document: doc, storage: null });
  assert.equal(toggle(shell), undefined);
  shell.setCollapsed(true);
  assert.equal(shell.collapsed, false);
  assert.equal(shell.element.getAttribute("data-collapsed"), null);
});

test("toggle: button with aria-expanded, aria-controls and a name that says what it does", () => {
  const shell = make();
  const b = toggle(shell);
  assert.equal(b.tag, "button");
  assert.equal(b.attrs.type, "button");
  assert.equal(b.attrs["aria-controls"], "rj-shell-sidebar");
  assert.equal(shell.element.find((n) => n.attrs.id === "rj-shell-sidebar").tag, "nav");
  assert.equal(b.attrs["aria-expanded"], "true");
  assert.equal(b.attrs["aria-label"], "Collapse navigation");
  b.emit("click");
  assert.equal(shell.collapsed, true);
  assert.equal(shell.element.getAttribute("data-collapsed"), "true");
  assert.equal(b.attrs["aria-expanded"], "false");
  assert.equal(b.attrs["aria-label"], "Expand navigation");
  b.focus();
  b.emit("click");
  assert.equal(shell.collapsed, false);
  assert.equal(FakeNode.active, b, "focus stays on the toggle");
});

test("state: stored choice wins, is written on change, survives update(), callback fires once per change", () => {
  const store = memory();
  store.setItem("nav", "true");
  const seen = [];
  const shell = make({ storageKey: "nav", collapsed: false, onCollapsedChange: (v) => seen.push(v) }, store);
  assert.equal(shell.collapsed, true);
  shell.update({ active: "b" });
  assert.equal(shell.collapsed, true);
  assert.equal(toggle(shell).attrs["aria-expanded"], "false");
  shell.setCollapsed(false);
  shell.setCollapsed(false);
  assert.equal(store.getItem("nav"), "false");
  assert.deepEqual(seen, [false]);
  const next = make({ storageKey: "nav" }, store);
  assert.equal(next.collapsed, false, "the next page starts open");
});

test("broken storage keeps the state in memory", () => {
  const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); } };
  const shell = make({ storageKey: "nav", collapsed: true }, broken);
  assert.equal(shell.collapsed, true);
  shell.setCollapsed(false);
  assert.equal(shell.collapsed, false);
});

test("items without an icon show their first letter in the rail", () => {
  const shell = make();
  const initial = shell.element.find((n) => n.attrs.class === "rj-shell__initial");
  assert.equal(initial.textContent, "I");
  assert.equal(initial.attrs["aria-hidden"], "true");
});

test("config is checked", () => {
  assert.throws(() => validateConfig({ items, onSignOut() {}, collapsible: "ja" }), /collapsible/);
  assert.throws(() => validateConfig({ items, onSignOut() {}, storageKey: "" }), /storageKey/);
  assert.throws(() => validateConfig({ items, onSignOut() {}, onCollapsedChange: 1 }), /onCollapsedChange/);
});

test("CSS: rail of 64 px from 1024 px, labels stay readable for screen readers, no motion with reduced motion, tokens only", () => {
  const css = readFileSync(new URL("../src/app-shell.css", import.meta.url), "utf8");
  assert.match(css, /--rj-shell-rail-width: 64px/);
  assert.match(css, /\.rj-shell\[data-collapsed="true"\] \.rj-shell__sidebar \{ width: var\(--rj-shell-rail-width\)/);
  assert.match(css, /clip-path: inset\(50%\)/);
  assert.match(css, /prefers-reduced-motion: reduce\)[\s\S]*transition: none/);
  // The round brand dot (border-radius 50 %) is the one allowed exception; motion and colour must be tokens.
  assert.deepEqual(checkTokens(css, { file: "src/app-shell.css" }).filter((f) => f.ruleId !== "RJ-TOK-004"), []);
});
