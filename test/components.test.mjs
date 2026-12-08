// Building blocks since 1.3.0: states, keyboard, failure case (invalid config), contrast, exports, React adapter.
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

test("Button: variants, sizes, defaults", () => {
  const b = ui.createButton({ label: "Save" }, opts);
  assert.equal(b.element.tag, "button");
  assert.equal(b.element.attrs.type, "button");
  assert.match(b.element.attrs.class, /rj-btn--primary/);
  assert.match(b.element.attrs.class, /rj-btn--md/);
  for (const variant of ui.BUTTON_VARIANTS)
    assert.match(ui.createButton({ label: "x", variant }, opts).element.attrs.class, new RegExp(`rj-btn--${variant}`));
});

test("Button: click via Enter and Space (native click), loading and disabled block", () => {
  let clicks = 0;
  const b = ui.createButton({ label: "Go", onClick: () => clicks++ }, opts);
  b.element.emit("click"); // Enter
  b.element.emit("click"); // Space
  assert.equal(clicks, 2);
  b.setLoading(true);
  assert.equal(b.element.attrs["aria-busy"], "true");
  assert.equal(b.element.attrs["aria-disabled"], "true");
  assert.equal(b.element.hasAttribute("disabled"), false, "focus stays on the button");
  b.element.emit("click");
  assert.equal(clicks, 2);
  b.setLoading(false);
  assert.equal(b.element.hasAttribute("aria-busy"), false);
  b.setDisabled(true);
  assert.equal(b.element.hasAttribute("disabled"), true);
  b.element.emit("click");
  assert.equal(clicks, 2);
});

test("Button: destroy removes the listeners", () => {
  const b = ui.createButton({ label: "x", onClick() {} }, opts);
  assert.equal(b.element.listenerCount(), 1);
  b.destroy();
  assert.equal(b.element.listenerCount(), 0);
});

// Entscheidung von EOS: The dom.js messages ("config fehlt", "muss einer von", "muss eine Funktion") stay German because the frozen composites and layout tests assert them.
test("Button: invalid config throws TypeError", () => {
  assert.throws(() => ui.createButton(undefined, opts), /RJ Button: config fehlt/);
  assert.throws(() => ui.createButton({}, opts), /RJ Button: config\.label/);
  assert.throws(() => ui.createButton({ label: "x", variant: "colourful" }, opts), /config\.variant muss einer von/);
  assert.throws(() => ui.createButton({ label: "x", size: "xl" }, opts), /config\.size/);
  assert.throws(() => ui.createButton({ label: "x", type: "link" }, opts), /config\.type/);
  assert.throws(() => ui.createButton({ label: "x", onClick: 1 }, opts), /config\.onClick muss eine Funktion/);
  assert.throws(() => ui.createButton({ label: "x" }, { document: null }), TypeError);
});

test("IconButton: screen reader name is required, icon is decorative", () => {
  const b = ui.createIconButton({ label: "Close", icon: "close" }, opts);
  assert.equal(b.element.attrs["aria-label"], "Close");
  assert.equal(b.element.children[0].attrs["aria-hidden"], "true");
  assert.throws(() => ui.createIconButton({ icon: "close" }, opts), /RJ IconButton: config\.label/);
  assert.throws(() => ui.createIconButton({ label: "x", icon: "doesnotexist" }, opts), /unknown icon/);
  let clicks = 0;
  ui.createIconButton({ label: "x", icon: "plus", onClick: () => clicks++ }, opts).element.emit("click");
  assert.equal(clicks, 1);
});

test("Link: external opens safely and tells the screen reader", () => {
  const a = ui.createLink({ label: "Start", href: "/" }, opts).element;
  assert.equal(a.attrs.href, "/");
  assert.equal(a.hasAttribute("target"), false);
  const ext = ui.createLink({ label: "Site", href: "https://ehsanrajol.com", external: true }, opts).element;
  assert.equal(ext.attrs.target, "_blank");
  assert.equal(ext.attrs.rel, "noopener noreferrer");
  assert.match(ext.children[0].textContent, /new window/);
  assert.throws(() => ui.createLink({ label: "x" }, opts), /config\.href/);
});

test("Field: label linked, help text and error via aria-describedby", () => {
  const f = ui.createField({ id: "mail", label: "Email", help: "Help", type: "email" }, opts);
  const label = f.element.find((n) => n.tag === "label");
  assert.equal(label.attrs.for, "mail");
  assert.equal(f.control.attrs.id, "mail");
  assert.equal(f.control.attrs.type, "email");
  assert.equal(f.control.attrs["aria-describedby"], "mail-help");
  assert.equal(f.control.hasAttribute("aria-invalid"), false);
  f.setError("Invalid");
  assert.equal(f.control.attrs["aria-invalid"], "true");
  assert.equal(f.control.attrs["aria-describedby"], "mail-help mail-error");
  const error = f.element.find((n) => n.attrs.id === "mail-error");
  assert.equal(error.attrs.role, "alert");
  assert.equal(error.textContent, "Invalid");
  assert.equal(error.hasAttribute("hidden"), false);
  f.setError(null);
  assert.equal(f.control.hasAttribute("aria-invalid"), false);
  assert.equal(error.hasAttribute("hidden"), true);
});

test("Field: without help text and error no aria-describedby; initial error set", () => {
  assert.equal(ui.createField({ id: "a", label: "A" }, opts).control.hasAttribute("aria-describedby"), false);
  const f = ui.createField({ id: "b", label: "B", error: "Wrong" }, opts);
  assert.equal(f.control.attrs["aria-invalid"], "true");
  assert.equal(f.control.attrs["aria-describedby"], "b-error");
});

test("Field: textarea, select and input callback", () => {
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

test("Field: invalid config", () => {
  assert.throws(() => ui.createField({ label: "x" }, opts), /RJ Field: config\.id/);
  assert.throws(() => ui.createField({ id: "x" }, opts), /config\.label/);
  assert.throws(() => ui.createField({ id: "x", label: "x", kind: "file" }, opts), /config\.kind/);
  assert.throws(() => ui.createField({ id: "x", label: "x", type: "color" }, opts), /config\.type/);
  assert.throws(() => ui.createField({ id: "x", label: "x", kind: "select" }, opts), /config\.options/);
  assert.throws(() => ui.createField({ id: "x", label: "x", kind: "select", options: [{ value: "a" }] }, opts), /config\.options/);
});

test("Choice: checkbox and radio with label, error and change", () => {
  let changed = 0;
  const c = ui.createChoice({ id: "terms", label: "Terms", checked: true, help: "Required", onChange: () => changed++ }, opts);
  assert.equal(c.control.attrs.type, "checkbox");
  assert.equal(c.control.hasAttribute("checked"), true);
  assert.equal(c.element.find((n) => n.tag === "label").attrs.for, "terms");
  assert.equal(c.control.attrs["aria-describedby"], "terms-help");
  c.control.emit("change");
  assert.equal(changed, 1);
  c.setError("Please confirm");
  assert.equal(c.control.attrs["aria-invalid"], "true");
  const r = ui.createChoice({ id: "r1", kind: "radio", name: "group", label: "A" }, opts);
  assert.equal(r.control.attrs.type, "radio");
  assert.equal(r.control.attrs.name, "group");
  assert.throws(() => ui.createChoice({ id: "r2", kind: "radio", label: "B" }, opts), /config\.name/);
  assert.throws(() => ui.createChoice({ id: "x", label: "x", kind: "knob" }, opts), /config\.kind/);
});

test("Switch: role switch, aria-checked toggles on click (Enter and Space)", () => {
  const seen = [];
  const s = ui.createSwitch({ label: "Notifications", onChange: (on) => seen.push(on) }, opts);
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

test("Badge and Status: tone values, text always present", () => {
  for (const tone of ui.TONES) assert.match(ui.createBadge({ label: "x", tone }, opts).element.attrs.class, new RegExp(`rj-badge--${tone}`));
  assert.throws(() => ui.createBadge({ label: "x", tone: "purple" }, opts), /config\.tone/);
  for (const tone of ["success", "warning", "error", "info"]) {
    const s = ui.createStatus({ label: "Text", tone }, opts).element;
    assert.match(s.attrs.class, new RegExp(`rj-status--${tone}`));
    assert.equal(s.children[0].attrs["aria-hidden"], "true");
    assert.equal(s.children[1].textContent, "Text");
  }
  assert.throws(() => ui.createStatus({ label: "x", tone: "neutral" }, opts), /config\.tone/);
});

test("Avatar: initials with name, image with alt, name is required", () => {
  const a = ui.createAvatar({ name: "Ehsan Rajol" }, opts).element;
  assert.equal(a.attrs["aria-label"], "Ehsan Rajol");
  assert.equal(a.attrs.role, "img");
  assert.equal(a.children[0].textContent, "ER");
  const img = ui.createAvatar({ name: "Ehsan", src: "/a.png" }, opts).element;
  assert.equal(img.tag, "img");
  assert.equal(img.attrs.alt, "Ehsan");
  assert.throws(() => ui.createAvatar({}, opts), /config\.name/);
});

test("Divider and Spinner", () => {
  assert.equal(ui.createDivider({}, opts).element.tag, "hr");
  const v = ui.createDivider({ orientation: "vertical" }, opts).element;
  assert.equal(v.attrs.role, "separator");
  assert.equal(v.attrs["aria-orientation"], "vertical");
  assert.throws(() => ui.createDivider({ orientation: "diagonal" }, opts), /config\.orientation/);
  assert.equal(ui.createSpinner({}, opts).element.attrs["aria-hidden"], "true");
  const named = ui.createSpinner({ label: "Loading" }, opts).element;
  assert.equal(named.attrs.role, "status");
  assert.equal(named.attrs["aria-label"], "Loading");
  assert.throws(() => ui.createSpinner({ label: 5 }, opts), /config\.label/);
});

test("Tooltip: focus and hover show, Escape closes, aria-describedby", () => {
  const target = new FakeNode("button");
  const t = ui.createTooltip({ id: "tip", text: "Help", target }, opts);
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
  assert.equal(t.tip.hasAttribute("hidden"), false, "other keys do not close it");
  t.element.emit("mouseleave");
  assert.equal(t.tip.hasAttribute("hidden"), true);
  assert.throws(() => ui.createTooltip({ id: "x", text: "x" }, opts), /config\.target/);
  assert.throws(() => ui.createTooltip({ id: "x", target }, opts), /config\.text/);
  t.destroy();
  assert.equal(target.listenerCount(), 0);
});

test("Icons: 24 viewBox, stroke 1.5, decorative; unknown name throws", () => {
  for (const name of Object.keys(ICONS)) {
    const svg = createIcon(name, opts);
    assert.equal(svg.attrs.viewBox, "0 0 24 24");
    assert.equal(svg.attrs["stroke-width"], "1.5");
    assert.equal(svg.attrs.stroke, "currentColor");
    assert.equal(svg.attrs["aria-hidden"], "true");
    assert.equal(svg.children[0].attrs.d, ICONS[name]);
  }
  assert.throws(() => createIcon("x", opts), /RJ Icon: unknown icon/);
  assert.throws(() => createIcon("check", { ...opts, size: -1 }), /options\.size/);
  assert.ok(Object.isFrozen(ICONS));
});

// WCAG contrast for opaque hex colours (as in tokens.test.mjs).
const lum = (hex) => {
  const c = hex.match(/\w\w/g).map((x) => parseInt(x, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

test("Contrast: status colours on ground and surface, text on danger, field border", () => {
  for (const mode of ["dark", "light"]) {
    const c = tokens.color[mode];
    for (const k of ["success", "danger", "warning", "accent-ink"])
      for (const ground of ["bg", "surface"]) assert.ok(contrast(c[k], c[ground]) >= 4.5, `${mode}: ${k} on ${ground}`);
    assert.ok(contrast(c.bg, c.danger) >= 4.5, `${mode}: text on danger`);
  }
  assert.ok(contrast(tokens.color.light["text-tertiary"], tokens.color.light.surface) >= 3, "field border light");
});

test("Exports: components, icons and style point to existing files, existing exports stay", () => {
  assert.equal(pkg.version, "2.4.0");
  for (const key of ["./components.js", "./components.css", "./icons.js", "./react", "./app-shell.js", "./app-shell.css", "./tokens.css", "./tokens.json"])
    assert.ok(existsSync(new URL(`../${pkg.exports[key]}`, import.meta.url)), key);
  assert.ok(pkg.files.includes("src/") && pkg.files.includes("examples/"));
  assert.equal(pkg.dependencies, undefined, "no runtime dependencies");
});

// Minimal React: useRef and useEffect run immediately, createElement returns the description.
function fakeReact() {
  const effects = [];
  return {
    effects,
    useRef: (v) => ({ current: v }),
    useEffect: (fn, deps) => effects.push({ fn, deps }),
    createElement: (type, props) => ({ type, props }),
  };
}

test("React adapter: builds the block in the host and tears it down on removal", () => {
  const React = fakeReact();
  const { Button, Switch } = createComponents(React);
  assert.equal(Button.displayName, "RjButton");
  const view = Button({ label: "Go", variant: "secondary", className: "x", document: opts.document, onClick: () => {} });
  // New render with a new function: same dependencies, so no rebuild (focus and input stay).
  Button({ label: "Go", variant: "secondary", document: opts.document, onClick: () => {} });
  assert.deepEqual(React.effects[1].deps, React.effects[0].deps);
  assert.ok(React.effects[0].deps.every((d) => typeof d !== "function"));
  assert.equal(view.type, "span");
  assert.equal(view.props.className, "x");
  assert.equal(view.props.style.display, "contents");
  const host = new FakeNode("span");
  view.props.ref.current = host;
  const cleanup = React.effects[0].fn();
  assert.match(host.children[0].attrs.class, /rj-btn--secondary/);
  assert.deepEqual(React.effects[0].deps, ["Go", "secondary"]);
  cleanup();
  assert.equal(host.children[0].removed, true);
  assert.equal(host.children[0].listenerCount(), 0);
  // Invalid props throw the same TypeError in the effect as the factory.
  Switch({ document: opts.document });
  assert.throws(() => React.effects[2].fn.call(null), TypeError);
});

test("React adapter: AppShell export stays unchanged", async () => {
  const mod = await import("../src/react.js");
  assert.equal(typeof mod.createAppShellComponent, "function");
});
