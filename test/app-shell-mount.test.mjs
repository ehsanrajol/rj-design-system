// Entscheidung von EOS: eigene Datei .mjs, weil `npm test` nur test/*.test.mjs ausführt und bestehende Tests unverändert bleiben.
// Entscheidung von EOS (EHS-2350): Fälle unverändert (5 Tests); die TypeError-Meldungen von src/app-shell.js bleiben, daher passen alle Assertions weiter.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mount } from "../src/app-shell.js";

class FakeNode {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; this.listeners = {}; this.textContent = ""; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  removeAttribute(k) { delete this.attrs[k]; }
  append(...c) { this.children.push(...c); }
  remove() { this.removed = true; }
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }
  click() { (this.listeners.click || []).forEach((f) => f({ preventDefault() {} })); }
  all() { return this.children.flatMap((c) => [c, ...c.all()]); }
}
const doc = { createElement: (t) => new FakeNode(t), createElementNS: (_n, t) => new FakeNode(t) };
const items = (n) => Array.from({ length: n }, (_, i) => ({ key: `k${i}`, label: `Punkt ${i}`, href: `/p${i}` }));
const cfg = (over = {}) => ({ items: items(3), active: "k1", onSignOut() {}, ...over });
const css = readFileSync(new URL("../src/app-shell.css", import.meta.url), "utf8");

test("mount rendert Navigation, Brand und App-Wechsler", () => {
  const target = new FakeNode("div");
  const shell = mount(target, cfg(), { document: doc });
  assert.equal(target.children[0], shell.element);
  const all = shell.element.all();
  assert.ok(all.some((n) => n.tag === "nav"));
  // 1.2.0: Die Marke ist ein Lockup mit Link; ohne config.app bleibt der neutrale Name.
  assert.ok(all.some((n) => n.attrs["data-part"] === "brand" && n.attrs["aria-label"] === "RJ. App"));
  assert.equal(shell.model.brand, "RJ. | App");
  assert.equal(all.filter((n) => n.attrs.class === "rj-shell__sidebar")[0].all().filter((n) => n.attrs["data-part"] === "app").length, 4);
});

test("aria-current am aktuellen Eintrag und benannter nav-Landmark", () => {
  const all = mount(new FakeNode("div"), cfg(), { document: doc }).element.all();
  const navs = all.filter((n) => n.tag === "nav");
  assert.ok(navs.length > 0 && navs.every((n) => n.attrs["aria-label"]));
  const current = all.filter((n) => n.attrs["aria-current"] === "page");
  assert.ok(current.length > 0 && current.every((n) => n.attrs["data-key"] === "k1"));
});

test("Abmelden ruft Callback per Enter und Leertaste", () => {
  // Abmelden ist ein natives <button type="button">: Enter und Leertaste lösen darauf ein click aus.
  let out = 0;
  const all = mount(new FakeNode("div"), cfg({ onSignOut: () => out++ }), { document: doc }).element.all();
  const buttons = all.filter((n) => n.attrs["data-part"] === "signout");
  assert.ok(buttons.length > 0);
  for (const b of buttons) {
    assert.equal(b.tag, "button");
    assert.equal(b.attrs.type, "button");
    b.click(); // Enter
    b.click(); // Leertaste
  }
  assert.equal(out, buttons.length * 2);
});

test("Mount-Fehler (fehlendes Zielelement) wirft sichtbaren Fehler und lässt das Ziel bedienbar", () => {
  assert.throws(() => mount(null, cfg(), { document: doc }), /RJ AppShell: mount: Zielelement fehlt/);
  const target = new FakeNode("div");
  const existing = new FakeNode("a");
  target.append(existing);
  assert.throws(() => mount(target, { onSignOut() {} }, { document: doc }), /RJ AppShell: config\.items/);
  assert.equal(target.children[0], existing);
  const alert = target.children[1];
  assert.equal(alert.attrs.role, "alert");
  assert.match(alert.textContent, /config\.items/);
});

test("Breakpoints: 390px Mobile-Tabs mit Mehr, 1024px Sidebar", () => {
  const all = mount(new FakeNode("div"), cfg({ items: items(8) }), { document: doc }).element.all();
  assert.equal(all.filter((n) => n.attrs["data-part"] === "tab").length, 4);
  assert.equal(all.filter((n) => n.attrs["data-part"] === "more").length, 1);
  const base = css.slice(0, css.indexOf("@media (min-width: 1024px)"));
  const wide = css.slice(css.indexOf("@media (min-width: 1024px)"));
  assert.ok(base.includes(".rj-shell__sidebar { display: none; }"));
  assert.ok(wide.includes("width: var(--rj-shell-sidebar-width)"));
  assert.ok(wide.includes(".rj-shell__tabs { display: none; }"));
});
