// Bausteine ab 1.3.0: Zustände, Tastatur, Fehlerfall (ungültige Konfiguration), Kontrast, Exporte, React-Adapter.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import * as ui from "../src/components.js";
import { ICONS, createIcon } from "../src/icons.js";
import { createComponents } from "../src/react.js";
import { FakeNode, opts } from "./fake-dom.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const tokens = JSON.parse(read("tokens.json"));
const pkg = JSON.parse(read("package.json"));

test("Button: Varianten, Größen, Standardwerte", () => {
  const b = ui.createButton({ label: "Speichern" }, opts);
  assert.equal(b.element.tag, "button");
  assert.equal(b.element.attrs.type, "button");
  assert.match(b.element.attrs.class, /rj-btn--primary/);
  assert.match(b.element.attrs.class, /rj-btn--md/);
  for (const variant of ui.BUTTON_VARIANTS)
    assert.match(ui.createButton({ label: "x", variant }, opts).element.attrs.class, new RegExp(`rj-btn--${variant}`));
});

test("Button: Klick per Enter und Leertaste (natives click), Laden und deaktiviert sperren", () => {
  let clicks = 0;
  const b = ui.createButton({ label: "Los", onClick: () => clicks++ }, opts);
  b.element.emit("click"); // Enter
  b.element.emit("click"); // Leertaste
  assert.equal(clicks, 2);
  b.setLoading(true);
  assert.equal(b.element.attrs["aria-busy"], "true");
  assert.equal(b.element.attrs["aria-disabled"], "true");
  assert.equal(b.element.hasAttribute("disabled"), false, "Fokus bleibt auf der Schaltfläche");
  b.element.emit("click");
  assert.equal(clicks, 2);
  b.setLoading(false);
  assert.equal(b.element.hasAttribute("aria-busy"), false);
  b.setDisabled(true);
  assert.equal(b.element.hasAttribute("disabled"), true);
  b.element.emit("click");
  assert.equal(clicks, 2);
});

test("Button: destroy löst die Listener", () => {
  const b = ui.createButton({ label: "x", onClick() {} }, opts);
  assert.equal(b.element.listenerCount(), 1);
  b.destroy();
  assert.equal(b.element.listenerCount(), 0);
});

test("Button: ungültige Konfiguration wirft TypeError", () => {
  assert.throws(() => ui.createButton(undefined, opts), /RJ Button: config fehlt/);
  assert.throws(() => ui.createButton({}, opts), /RJ Button: config\.label/);
  assert.throws(() => ui.createButton({ label: "x", variant: "bunt" }, opts), /config\.variant muss einer von/);
  assert.throws(() => ui.createButton({ label: "x", size: "xl" }, opts), /config\.size/);
  assert.throws(() => ui.createButton({ label: "x", type: "link" }, opts), /config\.type/);
  assert.throws(() => ui.createButton({ label: "x", onClick: 1 }, opts), /config\.onClick muss eine Funktion/);
  assert.throws(() => ui.createButton({ label: "x" }, { document: null }), TypeError);
});

test("IconButton: Screenreader-Name ist Pflicht, Icon ist dekorativ", () => {
  const b = ui.createIconButton({ label: "Schließen", icon: "close" }, opts);
  assert.equal(b.element.attrs["aria-label"], "Schließen");
  assert.equal(b.element.children[0].attrs["aria-hidden"], "true");
  assert.throws(() => ui.createIconButton({ icon: "close" }, opts), /RJ IconButton: config\.label/);
  assert.throws(() => ui.createIconButton({ label: "x", icon: "gibtsnicht" }, opts), /unbekanntes Icon/);
  let clicks = 0;
  ui.createIconButton({ label: "x", icon: "plus", onClick: () => clicks++ }, opts).element.emit("click");
  assert.equal(clicks, 1);
});

test("Link: extern öffnet sicher und sagt es dem Screenreader", () => {
  const a = ui.createLink({ label: "Start", href: "/" }, opts).element;
  assert.equal(a.attrs.href, "/");
  assert.equal(a.hasAttribute("target"), false);
  const ext = ui.createLink({ label: "Site", href: "https://ehsanrajol.com", external: true }, opts).element;
  assert.equal(ext.attrs.target, "_blank");
  assert.equal(ext.attrs.rel, "noopener noreferrer");
  assert.match(ext.children[0].textContent, /neuem Fenster/);
  assert.throws(() => ui.createLink({ label: "x" }, opts), /config\.href/);
});

test("Field: Label verknüpft, Hilfetext und Fehler über aria-describedby", () => {
  const f = ui.createField({ id: "mail", label: "E-Mail", help: "Hilfe", type: "email" }, opts);
  const label = f.element.find((n) => n.tag === "label");
  assert.equal(label.attrs.for, "mail");
  assert.equal(f.control.attrs.id, "mail");
  assert.equal(f.control.attrs.type, "email");
  assert.equal(f.control.attrs["aria-describedby"], "mail-help");
  assert.equal(f.control.hasAttribute("aria-invalid"), false);
  f.setError("Ungültig");
  assert.equal(f.control.attrs["aria-invalid"], "true");
  assert.equal(f.control.attrs["aria-describedby"], "mail-help mail-error");
  const error = f.element.find((n) => n.attrs.id === "mail-error");
  assert.equal(error.attrs.role, "alert");
  assert.equal(error.textContent, "Ungültig");
  assert.equal(error.hasAttribute("hidden"), false);
  f.setError(null);
  assert.equal(f.control.hasAttribute("aria-invalid"), false);
  assert.equal(error.hasAttribute("hidden"), true);
});

test("Field: ohne Hilfetext und Fehler kein aria-describedby; Anfangsfehler gesetzt", () => {
  assert.equal(ui.createField({ id: "a", label: "A" }, opts).control.hasAttribute("aria-describedby"), false);
  const f = ui.createField({ id: "b", label: "B", error: "Falsch" }, opts);
  assert.equal(f.control.attrs["aria-invalid"], "true");
  assert.equal(f.control.attrs["aria-describedby"], "b-error");
});

test("Field: Textbereich, Auswahl und Eingabe-Callback", () => {
  assert.equal(ui.createField({ id: "t", label: "T", kind: "textarea", value: "Text" }, opts).control.textContent, "Text");
  const sel = ui.createField({ id: "s", label: "S", kind: "select", value: "b", options: [{ value: "a", label: "A" }, { value: "b", label: "B" }] }, opts);
  const options = sel.control.children;
  assert.equal(options.length, 2);
  assert.equal(options[1].hasAttribute("selected"), true);
  const seen = [];
  const inp = ui.createField({ id: "i", label: "I", onInput: (e) => seen.push(e.k) }, opts);
  inp.control.emit("input", { k: 1 });
  assert.deepEqual(seen, [1]);
});

test("Field: ungültige Konfiguration", () => {
  assert.throws(() => ui.createField({ label: "x" }, opts), /RJ Field: config\.id/);
  assert.throws(() => ui.createField({ id: "x" }, opts), /config\.label/);
  assert.throws(() => ui.createField({ id: "x", label: "x", kind: "datei" }, opts), /config\.kind/);
  assert.throws(() => ui.createField({ id: "x", label: "x", type: "color" }, opts), /config\.type/);
  assert.throws(() => ui.createField({ id: "x", label: "x", kind: "select" }, opts), /config\.options/);
  assert.throws(() => ui.createField({ id: "x", label: "x", kind: "select", options: [{ value: "a" }] }, opts), /config\.options/);
});

test("Choice: Checkbox und Radio mit Label, Fehler und Änderung", () => {
  let changed = 0;
  const c = ui.createChoice({ id: "agb", label: "AGB", checked: true, help: "Pflicht", onChange: () => changed++ }, opts);
  assert.equal(c.control.attrs.type, "checkbox");
  assert.equal(c.control.hasAttribute("checked"), true);
  assert.equal(c.element.find((n) => n.tag === "label").attrs.for, "agb");
  assert.equal(c.control.attrs["aria-describedby"], "agb-help");
  c.control.emit("change");
  assert.equal(changed, 1);
  c.setError("Bitte bestätigen");
  assert.equal(c.control.attrs["aria-invalid"], "true");
  const r = ui.createChoice({ id: "r1", kind: "radio", name: "gruppe", label: "A" }, opts);
  assert.equal(r.control.attrs.type, "radio");
  assert.equal(r.control.attrs.name, "gruppe");
  assert.throws(() => ui.createChoice({ id: "r2", kind: "radio", label: "B" }, opts), /config\.name/);
  assert.throws(() => ui.createChoice({ id: "x", label: "x", kind: "knopf" }, opts), /config\.kind/);
});

test("Switch: role switch, aria-checked wechselt per Klick (Enter und Leertaste)", () => {
  const seen = [];
  const s = ui.createSwitch({ label: "Mitteilungen", onChange: (on) => seen.push(on) }, opts);
  assert.equal(s.element.tag, "button");
  assert.equal(s.element.attrs.role, "switch");
  assert.equal(s.element.attrs["aria-checked"], "false");
  s.element.emit("click");
  assert.equal(s.element.attrs["aria-checked"], "true");
  s.element.emit("click");
  assert.equal(s.element.attrs["aria-checked"], "false");
  assert.deepEqual(seen, [true, false]);
  assert.equal(ui.createSwitch({ label: "x", checked: true, disabled: true }, opts).element.attrs["aria-checked"], "true");
  assert.throws(() => ui.createSwitch({}, opts), /RJ Switch: config\.label/);
});

test("Badge und Status: Tonwerte, Text immer vorhanden", () => {
  for (const tone of ui.TONES) assert.match(ui.createBadge({ label: "x", tone }, opts).element.attrs.class, new RegExp(`rj-badge--${tone}`));
  assert.throws(() => ui.createBadge({ label: "x", tone: "lila" }, opts), /config\.tone/);
  for (const tone of ["success", "warning", "error", "info"]) {
    const s = ui.createStatus({ label: "Text", tone }, opts).element;
    assert.match(s.attrs.class, new RegExp(`rj-status--${tone}`));
    assert.equal(s.children[0].attrs["aria-hidden"], "true");
    assert.equal(s.children[1].textContent, "Text");
  }
  assert.throws(() => ui.createStatus({ label: "x", tone: "neutral" }, opts), /config\.tone/);
});

test("Avatar: Initialen mit Namen, Bild mit alt, Name ist Pflicht", () => {
  const a = ui.createAvatar({ name: "Ehsan Rajol" }, opts).element;
  assert.equal(a.attrs["aria-label"], "Ehsan Rajol");
  assert.equal(a.attrs.role, "img");
  assert.equal(a.children[0].textContent, "ER");
  const img = ui.createAvatar({ name: "Ehsan", src: "/a.png" }, opts).element;
  assert.equal(img.tag, "img");
  assert.equal(img.attrs.alt, "Ehsan");
  assert.throws(() => ui.createAvatar({}, opts), /config\.name/);
});

test("Divider und Spinner", () => {
  assert.equal(ui.createDivider({}, opts).element.tag, "hr");
  const v = ui.createDivider({ orientation: "vertical" }, opts).element;
  assert.equal(v.attrs.role, "separator");
  assert.equal(v.attrs["aria-orientation"], "vertical");
  assert.throws(() => ui.createDivider({ orientation: "schräg" }, opts), /config\.orientation/);
  assert.equal(ui.createSpinner({}, opts).element.attrs["aria-hidden"], "true");
  const named = ui.createSpinner({ label: "Lädt" }, opts).element;
  assert.equal(named.attrs.role, "status");
  assert.equal(named.attrs["aria-label"], "Lädt");
  assert.throws(() => ui.createSpinner({ label: 5 }, opts), /config\.label/);
});

test("Tooltip: Fokus und Hover zeigen, Escape schließt, aria-describedby", () => {
  const target = new FakeNode("button");
  const t = ui.createTooltip({ id: "tip", text: "Hilfe", target }, opts);
  assert.equal(target.attrs["aria-describedby"], "tip");
  assert.equal(t.tip.attrs.role, "tooltip");
  assert.equal(t.tip.hasAttribute("hidden"), true);
  target.emit("focus");
  assert.equal(t.tip.hasAttribute("hidden"), false);
  t.element.emit("keydown", { key: "Escape" });
  assert.equal(t.tip.hasAttribute("hidden"), true);
  t.element.emit("mouseenter");
  assert.equal(t.tip.hasAttribute("hidden"), false);
  t.element.emit("keydown", { key: "a" });
  assert.equal(t.tip.hasAttribute("hidden"), false, "andere Tasten schließen nicht");
  t.element.emit("mouseleave");
  assert.equal(t.tip.hasAttribute("hidden"), true);
  assert.throws(() => ui.createTooltip({ id: "x", text: "x" }, opts), /config\.target/);
  assert.throws(() => ui.createTooltip({ id: "x", target }, opts), /config\.text/);
  t.destroy();
  assert.equal(target.listenerCount(), 0);
});

test("Icons: 24er viewBox, Stroke 1.5, dekorativ; unbekannter Name wirft", () => {
  for (const name of Object.keys(ICONS)) {
    const svg = createIcon(name, opts);
    assert.equal(svg.attrs.viewBox, "0 0 24 24");
    assert.equal(svg.attrs["stroke-width"], "1.5");
    assert.equal(svg.attrs.stroke, "currentColor");
    assert.equal(svg.attrs["aria-hidden"], "true");
    assert.equal(svg.children[0].attrs.d, ICONS[name]);
  }
  assert.throws(() => createIcon("x", opts), /RJ Icon: unbekanntes Icon/);
  assert.throws(() => createIcon("check", { ...opts, size: -1 }), /options\.size/);
  assert.ok(Object.isFrozen(ICONS));
});

// WCAG-Kontrast für deckende Hex-Farben (wie in tokens.test.mjs).
const lum = (hex) => {
  const c = hex.match(/\w\w/g).map((x) => parseInt(x, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

test("Kontrast: Statusfarben auf Grund und Fläche, Schrift auf Gefahr, Feldrahmen", () => {
  for (const mode of ["dark", "light"]) {
    const c = tokens.color[mode];
    for (const k of ["success", "danger", "warning", "accent-ink"])
      for (const ground of ["bg", "surface"]) assert.ok(contrast(c[k], c[ground]) >= 4.5, `${mode}: ${k} auf ${ground}`);
    assert.ok(contrast(c.bg, c.danger) >= 4.5, `${mode}: Schrift auf Gefahr`);
  }
  assert.ok(contrast(tokens.color.light["text-tertiary"], tokens.color.light.surface) >= 3, "Feldrahmen hell");
});

test("Exporte: components, icons und Stil zeigen auf vorhandene Dateien, bestehende Exporte bleiben", () => {
  assert.equal(pkg.version, "1.5.0");
  for (const key of ["./components.js", "./components.css", "./icons.js", "./react", "./app-shell.js", "./app-shell.css", "./tokens.css", "./tokens.json"])
    assert.ok(existsSync(new URL(`../${pkg.exports[key]}`, import.meta.url)), key);
  assert.ok(pkg.files.includes("src/") && pkg.files.includes("examples/"));
  assert.equal(pkg.dependencies, undefined, "keine Laufzeit-Abhängigkeiten");
});

// Minimales React: useRef und useEffect laufen sofort, createElement liefert die Beschreibung.
function fakeReact() {
  const effects = [];
  return {
    effects,
    useRef: (v) => ({ current: v }),
    useEffect: (fn, deps) => effects.push({ fn, deps }),
    createElement: (type, props) => ({ type, props }),
  };
}

test("React-Adapter: baut den Baustein im Host auf und beim Entfernen ab", () => {
  const React = fakeReact();
  const { Button, Switch } = createComponents(React);
  assert.equal(Button.displayName, "RjButton");
  const view = Button({ label: "Los", variant: "secondary", className: "x", document: opts.document, onClick: () => {} });
  // Neuer Render mit neuer Funktion: gleiche Abhängigkeiten, also kein Neuaufbau (Fokus und Eingabe bleiben).
  Button({ label: "Los", variant: "secondary", document: opts.document, onClick: () => {} });
  assert.deepEqual(React.effects[1].deps, React.effects[0].deps);
  assert.ok(React.effects[0].deps.every((d) => typeof d !== "function"));
  assert.equal(view.type, "span");
  assert.equal(view.props.className, "x");
  assert.equal(view.props.style.display, "contents");
  const host = new FakeNode("span");
  view.props.ref.current = host;
  const cleanup = React.effects[0].fn();
  assert.match(host.children[0].attrs.class, /rj-btn--secondary/);
  assert.deepEqual(React.effects[0].deps, ["Los", "secondary"]);
  cleanup();
  assert.equal(host.children[0].removed, true);
  assert.equal(host.children[0].listenerCount(), 0);
  // Ungültige Props werfen im Effekt denselben TypeError wie die Factory.
  Switch({ document: opts.document });
  assert.throws(() => React.effects[2].fn.call(null), TypeError);
});

test("React-Adapter: AppShell-Export bleibt unverändert", async () => {
  const mod = await import("../src/react.js");
  assert.equal(typeof mod.createAppShellComponent, "function");
});
