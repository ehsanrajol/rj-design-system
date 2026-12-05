// 1.2.0: Die AppShell folgt dem RJ-Navigationsstandard (docs/rj-app-navigation.md). Nur synthetische Daten.
// Entscheidung von EOS (EHS-2350): Fälle unverändert (9 Tests); die TypeError-Meldungen von src/app-shell.js bleiben, daher passen alle Assertions weiter.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildModel, createAppShell, mount } from "../src/app-shell.js";
import { createAppShellComponent } from "../src/react.js";

class FakeNode {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; this.listeners = {}; this.textContent = ""; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  removeAttribute(k) { delete this.attrs[k]; }
  append(...c) { this.children.push(...c); }
  replaceChildren(...c) { this.children = [...c]; }
  remove() { this.removed = true; }
  focus() { this.focused = (this.focused || 0) + 1; }
  contains(n) { return n === this || this.all().includes(n); }
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }
  click() { const e = { target: this, prevented: false, preventDefault() { this.prevented = true; } }; (this.listeners.click || []).forEach((f) => f(e)); return e; }
  all() { return this.children.flatMap((c) => [c, ...c.all()]); }
}
function fakeDocument() {
  const listeners = {};
  return {
    listeners,
    createElement: (t) => new FakeNode(t),
    createElementNS: (_n, t) => new FakeNode(t),
    addEventListener: (t, f) => (listeners[t] ||= []).push(f),
    removeEventListener: (t, f) => { listeners[t] = (listeners[t] || []).filter((x) => x !== f); },
    fire: (t, e) => (listeners[t] || []).forEach((f) => f(e)),
  };
}
const items = (n, extra = {}) => Array.from({ length: n }, (_, i) => ({ key: `k${i}`, label: `Punkt ${i}`, href: `/p${i}`, ...extra }));
const make = (over = {}, doc = fakeDocument()) => createAppShell({ items: items(3), active: "k1", onSignOut() {}, ...over }, { document: doc });
const cls = (root, c) => root.all().filter((n) => n.attrs.class === c);
const part = (root, p) => root.all().filter((n) => n.attrs["data-part"] === p);
const sidebar = (root) => cls(root, "rj-shell__sidebar")[0];
const more = (root) => cls(root, "rj-shell__more")[0];

test("Marke: Lockup mit App-Name und Link zur Startseite; aktuelle App im Wechsler", () => {
  const shell = make({ app: "st", homeHref: "/linkedin" });
  assert.equal(shell.model.brand, "RJ. | Studio");
  const brand = part(sidebar(shell.element), "brand")[0];
  assert.equal(brand.tag, "a");
  assert.equal(brand.attrs.href, "/linkedin");
  assert.equal(brand.attrs["aria-label"], "RJ. Studio");
  assert.deepEqual(brand.all().map((n) => n.textContent).filter(Boolean), ["RJ", "Studio"]);
  assert.equal(cls(brand, "rj-shell__dot").length, 1);
  const current = part(sidebar(shell.element), "app").filter((a) => a.attrs["aria-current"] === "page");
  assert.deepEqual(current.map((a) => a.attrs["data-key"]), ["st"]);
  // Jeder Wechsler-Eintrag: Logo-Kachel (zwei Buchstaben, Punkt) plus Name, echter Link.
  for (const a of part(sidebar(shell.element), "app")) {
    assert.equal(a.tag, "a");
    assert.match(a.attrs.href, /^https:\/\/(os|studio|style|learning)\.ehsanrajol\.com$/);
    assert.equal(cls(a, "rj-shell__app-logo").length, 1);
  }
  // Fehlerfall: eine unbekannte App ist keine Marke.
  assert.throws(() => make({ app: "xx" }), /RJ AppShell: config\.app muss einer von os, st, sy, lr sein/);
  // Regression: ohne app bleibt der neutrale Name, nichts ist im Wechsler aktiv, Ziel ist „/“.
  const plain = make();
  assert.equal(plain.model.brand, "RJ. | App");
  assert.equal(part(plain.element, "brand")[0].attrs.href, "/");
  assert.equal(part(plain.element, "app").filter((a) => a.attrs["aria-current"]).length, 0);
});

test("Mobil: oben nur die Marke; „Mehr“ enthält übrige Punkte, Wechsler, Konto, Einstellungen, Abmelden", () => {
  const root = make({ items: items(7), active: "k6", app: "os", accountHref: "https://os.ehsanrajol.com/login" }).element;
  const top = cls(root, "rj-shell__topbar")[0];
  assert.deepEqual(top.all().map((n) => n.attrs["data-part"]).filter(Boolean), ["brand"]);
  const panel = more(root);
  assert.deepEqual(part(panel, "overflow").map((n) => n.attrs["data-key"]), ["k4", "k5", "k6"]);
  assert.equal(part(panel, "app").length, 4);
  assert.deepEqual(["account", "settings", "signout"].map((p) => part(panel, p).length), [1, 1, 1]);
  assert.equal(part(panel, "account")[0].attrs.href, "https://os.ehsanrajol.com/login");
  // Der aktive Punkt liegt unter „Mehr“: die Schaltfläche zeigt es an.
  assert.equal(part(root, "more")[0].attrs["data-active"], "true");
  assert.equal(part(root, "tab").length, 4);
  // Regression: auch mit wenigen Punkten bleibt alles erreichbar, nichts doppelt in den Tabs.
  const small = make({ items: items(2) }).element;
  assert.deepEqual(part(small, "tab").map((n) => n.attrs["data-key"]), ["k0", "k1"]);
  assert.equal(part(more(small), "overflow").length, 0);
  assert.equal(part(more(small), "signout").length, 1);
});

test("„Mehr“: öffnet per Klick, schließt mit Escape (Fokus zurück) und mit Klick daneben", () => {
  const doc = fakeDocument();
  const shell = make({ items: items(6) }, doc);
  const button = part(shell.element, "more")[0];
  const panel = more(shell.element);
  assert.equal(button.attrs["aria-expanded"], "false");
  assert.equal(panel.attrs.hidden, "");
  assert.equal(button.attrs["aria-controls"], panel.attrs.id);
  button.click();
  assert.equal(button.attrs["aria-expanded"], "true");
  assert.equal("hidden" in panel.attrs, false);
  doc.fire("keydown", { key: "Escape" });
  assert.equal(button.attrs["aria-expanded"], "false");
  assert.equal(button.focused, 1);
  button.click();
  doc.fire("click", { target: part(panel, "overflow")[0] }); // Klick im Blatt lässt es offen
  assert.equal(button.attrs["aria-expanded"], "true");
  doc.fire("click", { target: new FakeNode("main") });
  assert.equal(button.attrs["aria-expanded"], "false");
  assert.equal(button.focused, 1); // Klick daneben nimmt den Fokus nicht weg
  // Regression: andere Tasten ändern nichts; nach destroy hängt kein Listener mehr am Dokument.
  button.click();
  doc.fire("keydown", { key: "Enter" });
  assert.equal(button.attrs["aria-expanded"], "true");
  shell.destroy();
  assert.deepEqual([doc.listeners.keydown.length, doc.listeners.click.length], [0, 0]);
});

test("Tabs: `tab: true` wählt sie aus, sonst die ersten vier; nie mehr als fünf mit „Mehr“", () => {
  const chosen = items(8).map((i, n) => (n === 0 || n === 5 || n === 7 ? { ...i, tab: true } : i));
  const model = buildModel({ items: chosen, onSignOut() {} });
  assert.deepEqual(model.tabs.map((i) => i.key), ["k0", "k5", "k7"]);
  assert.deepEqual(model.overflow.map((i) => i.key), ["k1", "k2", "k3", "k4", "k6"]);
  // Fehlerfall: mehr als vier markierte Punkte werden auf vier begrenzt, der Rest bleibt unter „Mehr“ erreichbar.
  const many = buildModel({ items: items(7, { tab: true }), onSignOut() {} });
  assert.equal(many.tabs.length, 4);
  assert.equal(many.tabs.length + many.overflow.length, 7);
  // Regression: ohne Markierung die ersten vier.
  assert.deepEqual(buildModel({ items: items(6), onSignOut() {} }).tabs.map((i) => i.key), ["k0", "k1", "k2", "k3"]);
});

test("Gruppen: benannte Bereiche mit eigenen Punkten, in Seitenleiste und unter „Mehr“", () => {
  const groups = [
    { key: "linkedin", label: "Geschäftlich", hint: "LinkedIn", items: [{ key: "li-posts", label: "Posts", href: "/linkedin", tab: true }, { key: "li-ideas", label: "Neue Idee", href: "/linkedin/ideen", tab: true }] },
    { key: "instagram", label: "Privat", hint: "Instagram", items: [{ key: "ig-posts", label: "Posts", href: "/instagram" }] },
  ];
  const shell = make({ items: undefined, groups, active: "ig-posts", app: "st" });
  const side = sidebar(shell.element);
  const labelled = side.all().filter((n) => n.attrs.role === "group");
  assert.equal(labelled.length, 2);
  for (const g of labelled) assert.ok(side.all().some((n) => n.attrs.id === g.attrs["aria-labelledby"]));
  assert.deepEqual(labelled.map((g) => part(g, "item").map((i) => i.attrs["data-key"])), [["li-posts", "li-ideas"], ["ig-posts"]]);
  assert.deepEqual(side.all().filter((n) => n.tag === "small").map((n) => n.textContent), ["LinkedIn", "Instagram"]);
  assert.equal(part(side, "item").filter((i) => i.attrs["aria-current"] === "page")[0].attrs["data-key"], "ig-posts");
  // Unter „Mehr“ nur die Gruppe, die dort Punkte hat; die IDs kollidieren nicht mit der Seitenleiste.
  const groupsInMore = more(shell.element).all().filter((n) => n.attrs.role === "group");
  assert.deepEqual(groupsInMore.map((g) => part(g, "overflow").map((i) => i.attrs["data-key"])), [["ig-posts"]]);
  const ids = shell.element.all().map((n) => n.attrs.id).filter(Boolean);
  assert.equal(new Set(ids).size, ids.length);
  // Fehlerfall: leere Gruppe oder Gruppe ohne Namen.
  assert.throws(() => make({ items: undefined, groups: [] }), /config\.groups muss eine nicht leere Liste sein/);
  assert.throws(() => make({ items: undefined, groups: [{ key: "a", label: "A", items: [] }] }), /config\.groups\[0\]\.items/);
  assert.throws(() => make({ items: undefined, groups: [{ key: "a", items: items(1) }] }), /config\.groups\[0\]\.label/);
});

test("Kein toter Eintrag: Konto und Einstellungen entfallen ohne Ziel; Abmelden als Formular", () => {
  const bare = make({ settingsHref: false }).element;
  assert.deepEqual(["account", "settings"].map((p) => part(bare, p).length), [0, 0]);
  assert.equal(part(sidebar(bare), "signout").length, 1);
  // Konto als Funktion bleibt eine Schaltfläche, als Ziel ein Link.
  let asked = 0;
  const fn = make({ onAccount: () => asked++ }).element;
  assert.equal(part(sidebar(fn), "account")[0].tag, "button");
  part(sidebar(fn), "account")[0].click();
  assert.equal(asked, 1);
  assert.equal(part(sidebar(make({ accountHref: "/konto" }).element), "account")[0].tag, "a");
  // Abmelden als echtes Formular (Apps ohne eigene Sitzung); onSignOut ist dann nicht nötig.
  const form = createAppShell({ items: items(2), signOutForm: { action: "https://os.ehsanrajol.com/auth/logout", fields: { next: "https://studio.ehsanrajol.com" } } }, { document: fakeDocument() }).element;
  const f = part(sidebar(form), "signout-form")[0];
  assert.deepEqual([f.tag, f.attrs.method, f.attrs.action], ["form", "post", "https://os.ehsanrajol.com/auth/logout"]);
  assert.deepEqual(f.all().filter((n) => n.tag === "input").map((n) => [n.attrs.type, n.attrs.name, n.attrs.value]), [["hidden", "next", "https://studio.ehsanrajol.com"]]);
  assert.equal(part(f, "signout")[0].attrs.type, "submit");
  // Fehlerfall: weder Funktion noch Formular, oder ein kaputtes Formular.
  assert.throws(() => createAppShell({ items: items(1) }, { document: fakeDocument() }), /config\.onSignOut \(Funktion\) fehlt/);
  assert.throws(() => make({ signOutForm: {} }), /config\.signOutForm\.action/);
  assert.throws(() => make({ signOutForm: { action: "/x", fields: { next: 1 } } }), /config\.signOutForm\.fields/);
  assert.throws(() => make({ settingsHref: "" }), /config\.settingsHref/);
  assert.throws(() => make({ accountHref: 5 }), /config\.accountHref/);
  // Regression: Standard bleibt „/settings“.
  assert.equal(part(sidebar(make().element), "settings")[0].attrs.href, "/settings");
});

test("update: ändert active ohne neu einzuhängen; eine ungültige Config ändert nichts", () => {
  const container = new FakeNode("div");
  const doc = fakeDocument();
  const shell = createAppShell({ items: items(3), active: "k0", onSignOut() {} }, { document: doc, container });
  const current = () => part(sidebar(shell.element), "item").filter((i) => i.attrs["aria-current"] === "page").map((i) => i.attrs["data-key"]);
  assert.deepEqual(current(), ["k0"]);
  const same = shell.element;
  assert.equal(shell.update({ active: "k2" }), shell);
  assert.equal(shell.element, same);
  assert.deepEqual(container.children, [same]);
  assert.deepEqual(current(), ["k2"]);
  assert.equal(shell.model.active, "k2");
  assert.equal(shell.element.children.length, 3); // Seitenleiste, obere Leiste, Tabs: nichts doppelt
  assert.deepEqual([doc.listeners.keydown.length, doc.listeners.click.length], [1, 1]);
  assert.throws(() => shell.update({ items: [] }), /config\.items/);
  assert.deepEqual(current(), ["k2"]);
  // Fokusmodus an und wieder aus.
  shell.update({ focusMode: true });
  assert.equal(shell.element.attrs["data-focus"], "true");
  assert.equal(part(shell.element, "item").length, 0);
  shell.update({ focusMode: false });
  assert.equal("data-focus" in shell.element.attrs, false);
  assert.equal(part(sidebar(shell.element), "item").length, 3);
});

test("Regression: eine Config aus 1.1 rendert weiter, mit mount und dem React-Adapter", () => {
  const old = { items: items(9), active: "k0", navigate() {}, onSignOut() {}, onAccount() {}, settingsHref: "#settings", focusMode: false };
  const target = new FakeNode("div");
  const shell = mount(target, old, { document: fakeDocument() });
  assert.equal(target.children[0], shell.element);
  assert.deepEqual(["account", "settings", "signout"].map((p) => part(sidebar(shell.element), p).length), [1, 1, 1]);
  assert.equal(part(sidebar(shell.element), "item").length, 9);
  const effects = [];
  const React = { useRef: (v) => ({ current: v }), useEffect: (f) => effects.push(f), createElement: (type, props) => ({ type, props }) };
  const view = createAppShellComponent(React)({ config: old, document: fakeDocument() });
  view.props.ref.current = new FakeNode("div");
  const off = effects[0]();
  assert.equal(view.props.ref.current.children.length, 1);
  assert.equal(typeof off, "function");
});

test("CSS: nur Tokens, Maße des Standards, runder Punkt als einzige Rundung", () => {
  const css = readFileSync(new URL("../src/app-shell.css", import.meta.url), "utf8");
  assert.equal(/#[0-9a-fA-F]{3,8}\b/.test(css), false);
  for (const s of ["240px", "1024px", "44px", "56px", "env(safe-area-inset-bottom)", "env(safe-area-inset-top)", ":focus-visible", ".rj-shell__dot", ".rj-shell__app-logo", ".rj-shell__section-label", "var(--overlay)"])
    assert.ok(css.includes(s), s);
  // Der Inhalt neben der Seitenleiste kennt deren Breite (in 1.1 fehlte die Variable dort: Inhalt lag unter der Leiste).
  assert.match(css, /\.rj-shell,\s*\.rj-shell-content \{[^}]*--rj-shell-sidebar-width: 240px/);
  assert.match(css, /\.rj-shell__sidebar \{[^}]*box-sizing: border-box/);
  // 1.6.1: Schrift fest in der Shell, nicht von der App geerbt; Links 15 px, App-Name 16 px, Logo 24 px.
  assert.match(css, /\.rj-shell \{[^}]*font-size: 15px/);
  assert.match(css, /\.rj-shell__app-name \{[^}]*font-size: 16px/);
  assert.match(css, /\.rj-shell__brand \{[^}]*font-size: 24px/);
  const rounded = [...css.matchAll(/border-radius:\s*([^;]+);/g)].map((m) => m[1].trim());
  assert.deepEqual(rounded.filter((r) => r !== "var(--radius)"), ["50%"]);
});
