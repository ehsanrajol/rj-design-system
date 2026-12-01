// RJ. Icon-Satz ab 1.6.0: Raster, Strichregeln, Markenpunkt, DOM- und String-Weg, AppShell mit Icon-Namen.
import test from "node:test";
import assert from "node:assert/strict";
import { ICONS, ICON_NAMES, ICON_ATTRS, createIcon, iconSvg, isIcon } from "../src/icons.js";
import { buildModel, createAppShell } from "../src/app-shell.js";
import { FakeDocument } from "./fake-dom.mjs";

const numbers = (d) => (d.match(/-?\d*\.?\d+/g) || []).map(Number);

test("Satz: mindestens 80 Icons, Namen in kebab-case, eingefroren, die Icons der Bausteine bleiben", () => {
  assert.ok(ICON_NAMES.length >= 80, `${ICON_NAMES.length} Icons`);
  for (const name of ICON_NAMES) assert.match(name, /^[a-z]+(-[a-z]+)*$/, name);
  for (const name of ["check", "chevron-down", "close", "plus", "info", "alert"]) assert.ok(isIcon(name), name);
  assert.ok(Object.isFrozen(ICONS) && Object.isFrozen(ICON_NAMES));
  assert.equal(isIcon("toString"), false);
});

test("Geometrie: ein Pfad je Icon, nur Linien, Bögen und Polygone im 24er Raster mit 2 px Rand", () => {
  for (const [name, d] of Object.entries(ICONS)) {
    assert.match(d, /^[Mm][MmLlHhVvAaZz\d\s.,-]+$/, `${name}: nur M, L, H, V, A, Z (keine Kurven außer Kreisbögen)`);
    // Absolute Koordinaten (nach M, L, H, V) liegen im Raster mit Rand für den halben Strich.
    for (const [, cmd, args] of d.matchAll(/([MLHV])([^A-Za-z]*)/g))
      for (const v of numbers(args)) assert.ok(v >= 1.5 && v <= 22.5, `${name}: ${cmd}${args} verlässt das Raster`);
  }
});

test("Strich: 1.5, currentColor, eckig (square, miter), keine Füllung, dekorativ", () => {
  assert.deepEqual({ ...ICON_ATTRS }, {
    viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.5",
    "stroke-linecap": "square", "stroke-linejoin": "miter", "aria-hidden": "true", focusable: "false",
  });
});

test("Markenpunkt: die einzige runde Form ist ein Kreis mit r 0.75 (Scheibe 3 px) oder ein gezeichneter Ring", () => {
  for (const [name, d] of Object.entries(ICONS))
    for (const [, args] of d.matchAll(/[Aa]([^A-Za-z]*)/g)) {
      const [rx, ry] = numbers(args);
      assert.equal(rx, ry, `${name}: nur Kreisbögen`);
    }
  for (const name of ["more", "info", "alert", "help", "lock", "tag", "rss", "target"]) assert.match(ICONS[name], /a\.75\.75 0 1 0 1\.5 0/, `${name} trägt den Markenpunkt`);
});

test("DOM: createIcon zeichnet mit den festen Attributen; Größe, Klasse, Fehler", () => {
  const doc = new FakeDocument();
  const svg = createIcon("board", { document: doc, size: 16, className: "nav" });
  assert.equal(svg.attrs.class, "rj-icon nav");
  assert.equal(svg.attrs.width, "16");
  assert.equal(svg.attrs["stroke-linecap"], "square");
  assert.equal(svg.children[0].attrs.d, ICONS.board);
  assert.throws(() => createIcon("gibtsnicht", { document: doc }), /RJ Icon: unbekanntes Icon "gibtsnicht"/);
  assert.throws(() => createIcon("board", { document: doc, size: 0 }), /options\.size/);
});

test("String: iconSvg liefert dieselbe Grafik für Template-Strings", () => {
  const s = iconSvg("trash", { size: 18 });
  assert.match(s, /^<svg class="rj-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1\.5" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true" focusable="false" width="18" height="18"><path d="[^"]+"\/><\/svg>$/);
  assert.ok(s.includes(ICONS.trash));
  assert.match(iconSvg("check"), /width="20"/);
  assert.match(iconSvg("check", { className: "x" }), /class="rj-icon x"/);
  assert.throws(() => iconSvg("<script>"), /unbekanntes Icon/);
});

test("AppShell: icon als Name, alter SVG-Pfad bleibt gültig, unbekannter Name wirft", () => {
  const base = { onSignOut() {}, accountHref: "/konto" };
  const doc = new FakeDocument();
  const shell = createAppShell({ ...base, items: [{ key: "a", label: "Posts", href: "/", icon: "board" }, { key: "b", label: "Alt", href: "/b", icon: "M4 4h16" }] }, { document: doc });
  const paths = shell.element.all().filter((x) => x.tag === "path").map((x) => x.attrs.d);
  assert.ok(paths.includes(ICONS.board) && paths.includes("M4 4h16"));
  // Konto, Abmelden und Mehr tragen feste Icons aus dem Satz.
  for (const name of ["user", "sign-out", "more"]) assert.ok(paths.includes(ICONS[name]), name);
  assert.throws(() => buildModel({ ...base, items: [{ key: "a", label: "A", href: "/", icon: "posts" }] }), /items\[0\]\.icon/);
});
