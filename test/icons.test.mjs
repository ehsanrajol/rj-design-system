// RJ. Icon set since 1.6.0: grid, stroke rules, brand dot, DOM and string paths, AppShell with icon names.
import test from "node:test";
import assert from "node:assert/strict";
import { ICONS, ICON_NAMES, ICON_ATTRS, createIcon, iconSvg, isIcon } from "../src/icons.js";
import { buildModel, createAppShell } from "../src/app-shell.js";
import { FakeDocument } from "./fake-dom.mjs";

const numbers = (d) => (d.match(/-?\d*\.?\d+/g) || []).map(Number);

test("Set: at least 80 icons, kebab-case names, frozen, the icons of the building blocks stay", () => {
  assert.ok(ICON_NAMES.length >= 80, `${ICON_NAMES.length} icons`);
  for (const name of ICON_NAMES) assert.match(name, /^[a-z]+(-[a-z]+)*$/, name);
  for (const name of ["check", "chevron-down", "close", "plus", "info", "alert"]) assert.ok(isIcon(name), name);
  assert.ok(Object.isFrozen(ICONS) && Object.isFrozen(ICON_NAMES));
  assert.equal(isIcon("toString"), false);
});

test("Geometry: one path per icon, only lines, arcs and polygons on the 24 grid with a 2 px margin", () => {
  for (const [name, d] of Object.entries(ICONS)) {
    assert.match(d, /^[Mm][MmLlHhVvAaZz\d\s.,-]+$/, `${name}: only M, L, H, V, A, Z (no curves except circular arcs)`);
    // Absolute coordinates (after M, L, H, V) lie on the grid with a margin for half the stroke.
    for (const [, cmd, args] of d.matchAll(/([MLHV])([^A-Za-z]*)/g))
      for (const v of numbers(args)) assert.ok(v >= 1.5 && v <= 22.5, `${name}: ${cmd}${args} leaves the grid`);
  }
});

test("Stroke: 1.5, currentColor, angular (square, miter), no fill, decorative",() => {
  assert.deepEqual({ ...ICON_ATTRS }, {
    viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.5",
    "stroke-linecap": "square", "stroke-linejoin": "miter", "aria-hidden": "true", focusable: "false",
  });
});

test("Brand dot: the only round shape is a circle with r 0.75 (3 px disc) or a drawn ring", () => {
  for (const [name, d] of Object.entries(ICONS))
    for (const [, args] of d.matchAll(/[Aa]([^A-Za-z]*)/g)) {
      const [rx, ry] = numbers(args);
      assert.equal(rx, ry, `${name}: only circular arcs`);
    }
  for (const name of ["more", "info", "alert", "help", "lock", "tag", "rss", "target"]) assert.match(ICONS[name], /a\.75\.75 0 1 0 1\.5 0/, `${name} carries the brand dot`);
});

test("DOM: createIcon draws with the fixed attributes; size, class, error",() => {
  const doc = new FakeDocument();
  const svg = createIcon("board", { document: doc, size: 16, className: "nav" });
  assert.equal(svg.attrs.class, "rj-icon nav");
  assert.equal(svg.attrs.width, "16");
  assert.equal(svg.attrs["stroke-linecap"], "square");
  assert.equal(svg.children[0].attrs.d, ICONS.board);
  assert.throws(() => createIcon("doesnotexist", { document: doc }), /RJ Icon: unknown icon "doesnotexist"/);
  assert.throws(() => createIcon("board", { document: doc, size: 0 }), /options\.size/);
});

test("String: iconSvg returns the same graphic for template strings",() => {
  const s = iconSvg("trash", { size: 18 });
  assert.match(s, /^<svg class="rj-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1\.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" focusable="false" width="18" height="18"><path d="[^"]+"\/><\/svg>$/);
  assert.ok(s.includes(ICONS.trash));
  assert.match(iconSvg("check"), /width="20"/);
  assert.match(iconSvg("check", { className: "x" }), /class="rj-icon x"/);
  assert.throws(() => iconSvg("<script>"), /unknown icon/);
});

test("AppShell: icon as a name, old SVG path stays valid, unknown name throws", () => {
  const base = { onSignOut() {}, accountHref: "/konto" };
  const doc = new FakeDocument();
  const shell = createAppShell({ ...base, items: [{ key: "a", label: "Posts", href: "/", icon: "board" }, { key: "b", label: "Alt", href: "/b", icon: "M4 4h16" }] }, { document: doc });
  const paths = shell.element.all().filter((x) => x.tag === "path").map((x) => x.attrs.d);
  assert.ok(paths.includes(ICONS.board) && paths.includes("M4 4h16"));
  // Account, sign out and more carry fixed icons from the set.
  for (const name of ["user", "sign-out", "more"]) assert.ok(paths.includes(ICONS[name]), name);
  assert.throws(() => buildModel({ ...base, items: [{ key: "a", label: "A", href: "/", icon: "posts" }] }), /items\[0\]\.icon/);
});
