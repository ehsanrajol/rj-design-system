import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createAppShell, APP_TARGETS } from "../src/app-shell.js";
import { createAppShellComponent } from "../src/react.js";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// Minimales Fake-DOM, nur was die Shell nutzt (synthetische Daten, kein jsdom nötig).
class FakeNode {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.children = []; this.listeners = {}; this.textContent = ""; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  removeAttribute(k) { delete this.attrs[k]; }
  append(...c) { this.children.push(...c); }
  remove() { this.removed = true; }
  addEventListener(t, f) { (this.listeners[t] ||= []).push(f); }
  click() { const e = { prevented: false, preventDefault() { this.prevented = true; } }; (this.listeners.click || []).forEach((f) => f(e)); return e; }
  all() { return this.children.flatMap((c) => [c, ...c.all()]); }
}
const doc = { createElement: (t) => new FakeNode(t), createElementNS: (_n, t) => new FakeNode(t) };
const items = (n) => Array.from({ length: n }, (_, i) => ({ key: `k${i}`, label: `Punkt ${i}`, href: `/p${i}` }));
const make = (over = {}) => createAppShell({ items: items(3), active: "k1", onSignOut() {}, ...over }, { document: doc });
const part = (root, p) => root.all().filter((n) => n.attrs["data-part"] === p);
const sidebar = (root) => root.all().find((n) => n.attrs.class === "rj-shell__sidebar");
const hrefs = (root) => root.all().filter((n) => n.tag === "a").map((n) => n.attrs.href);

test("Reihenfolge", () => {
  const side = sidebar(make({ onAccount() {} }).element);
  const parts = side.all().map((n) => n.attrs["data-part"]).filter((p) => p && p !== "items" && p !== "apps");
  const collapsed = parts.filter((p, i) => p !== parts[i - 1]);
  assert.deepEqual(collapsed, ["brand", "item", "app", "account", "settings", "signout"]);
});

test("aria-current", () => {
  const side = sidebar(make().element);
  const cur = side.all().filter((n) => n.attrs["aria-current"]);
  assert.equal(cur.length, 1);
  assert.equal(cur[0].attrs["aria-current"], "page");
  assert.equal(cur[0].attrs["data-key"], "k1");
  assert.equal(cur[0].attrs["data-active"], "true");
  const none = sidebar(make({ active: "gibt-es-nicht" }).element);
  assert.equal(none.all().filter((n) => n.attrs["aria-current"]).length, 0);
});

test("maximal fünf Tabs", () => {
  for (const n of [3, 5, 9]) {
    const root = make({ items: items(n), active: "k0" }).element;
    const tabs = root.all().find((x) => x.attrs.class === "rj-shell__tabs");
    const entries = tabs.all().filter((x) => x.tag === "li" && x.children[0] && ["tab", "more"].includes(x.children[0].attrs["data-part"]));
    assert.ok(entries.length <= 5, `${n}: ${entries.length}`);
    const reachable = tabs.all().filter((x) => x.tag === "a").map((x) => x.attrs["data-key"]);
    for (const it of items(n)) assert.ok(reachable.includes(it.key), `${n}: ${it.key}`);
    // 1.2.0 (standard): "More" is always there, because switcher, account, settings and sign out live there.
    assert.equal(part(tabs, "more").length, 1);
  }
});

test("vier App-Ziele", () => {
  const expected = ["https://os.ehsanrajol.com", "https://studio.ehsanrajol.com", "https://style.ehsanrajol.com", "https://learning.ehsanrajol.com"];
  // 1.2.0 (standard): logo tile plus name; the switcher sits in the sidebar and under "More".
  const apps = (root) => part(sidebar(root), "app").map((a) => [a.children.at(-1).textContent, a.attrs.href]);
  assert.deepEqual(apps(make().element), [["EOS", expected[0]], ["Studio", expected[1]], ["Style", expected[2]], ["Learning", expected[3]]]);
  assert.deepEqual(apps(make({ apps: [{ key: "x", label: "X", href: "https://evil.example" }] }).element).map((a) => a[1]), expected);
  assert.deepEqual(APP_TARGETS.map((a) => a.href), expected);
});

test("Konfiguration", () => {
  assert.throws(() => createAppShell({ onSignOut() {} }, { document: doc }), /RJ AppShell: config\.items/);
  assert.throws(() => createAppShell({ items: items(1) }, { document: doc }), /RJ AppShell: config\.onSignOut/);
  let navigated, out = 0;
  const root = make({ navigate: (i) => (navigated = i.key), onSignOut: () => out++ }).element;
  const ev = part(sidebar(root), "item")[2].click();
  assert.equal(navigated, "k2");
  assert.ok(ev.prevented);
  part(sidebar(root), "signout")[0].click();
  assert.equal(out, 1);
  const focus = make({ focusMode: true }).element;
  assert.equal(part(focus, "item").length, 0);
  assert.equal(part(focus, "tab").length, 0);
  assert.equal(focus.all().some((n) => n.tag === "nav"), false);
});

test("CSS-Vertrag", () => {
  const css = read("src/app-shell.css");
  for (const s of ["240px", "1024px", "44px", "env(safe-area-inset-bottom)", ":focus-visible", ":active", "[disabled]"])
    assert.ok(css.includes(s), s);
  assert.equal(/#[0-9a-fA-F]{3,8}\b/.test(css), false);
});

test("React-Parität", () => {
  const effects = [];
  const React = {
    useRef: (v) => ({ current: v }),
    useEffect: (f) => effects.push(f),
    createElement: (type, props) => ({ type, props }),
  };
  const config = { items: items(9), active: "k0", onSignOut() {} };
  const view = createAppShellComponent(React)({ config, document: doc });
  const container = new FakeNode("div");
  view.props.ref.current = container;
  effects[0]();
  assert.deepEqual(hrefs(container), hrefs(createAppShell(config, { document: doc }).element));
});

test("README-Testvertrag", () => {
  const source = read("src/app-shell.js");
  const names = ["Main navigation", "Tabs", "Apps", "More", "Account", "Settings", "Sign out"];
  // Entscheidung von EOS: the README heading is English ("Test contract"); docs/app-shell.md keeps "Testvertrag" until it is translated.
  const section = (md, heading, title) => {
    const start = md.indexOf(`${heading} ${title}\n`);
    assert.ok(start >= 0, `${heading} ${title}`);
    const rest = md.slice(start + 1);
    const end = rest.search(/\n#{1,3} /);
    return end < 0 ? rest : rest.slice(0, end);
  };
  const readme = section(read("README.md"), "###", "Test contract");
  assert.ok(readme.length < 1200, `README-Testvertrag: ${readme.length} Zeichen`);
  const docs = section(read("docs/app-shell.md"), "##", "Testvertrag");
  for (const name of names) {
    assert.ok(source.includes(`"${name}"`), `Quelltext: ${name}`);
    assert.ok(readme.includes(name), `README: ${name}`);
    assert.ok(docs.includes(name), `docs: ${name}`);
  }
  // Entscheidung von EOS: „240 px“ wird gegen das CSS geprüft, die Zahl steht nicht im Quelltext der Shell.
  assert.ok(read("src/app-shell.css").includes("--rj-shell-sidebar-width: 240px"));
});

test("layout and shell keep structure", () => {
  const root = make({ onAccount() {} }).element;
  // Roles, classes and data parts are unchanged; only the visible texts and ARIA labels are English.
  assert.equal(root.attrs.class, "rj-shell");
  assert.equal(sidebar(root).tag, "nav");
  assert.equal(sidebar(root).attrs["aria-label"], "Main navigation");
  assert.equal(root.all().find((n) => n.attrs.class === "rj-shell__tabs").attrs["aria-label"], "Tabs");
  assert.deepEqual(part(sidebar(root), "signout")[0].children.at(-1).textContent, "Sign out");
  assert.equal(part(sidebar(root), "settings")[0].children.at(-1).textContent, "Settings");
  assert.equal(part(sidebar(root), "account")[0].children.at(-1).textContent, "Account");
  assert.equal(part(root, "more")[0].children.at(-1).textContent, "More");
  // Rejections are unchanged.
  assert.throws(() => createAppShell({ onSignOut() {} }, { document: doc }), /RJ AppShell: config\.items/);
});

test("deprecated alias still works", () => {
  // No alias is needed: docs/migration-2.0.md (Entscheidung von EOS, line 7) records that no German public identifier existed,
  // so every export stays under its name. Assert that the documented names still resolve.
  assert.equal(typeof createAppShell, "function");
  assert.equal(typeof createAppShellComponent, "function");
  assert.equal(APP_TARGETS.length, 4);
});

test("Paket", () => {
  const pkg = JSON.parse(read("package.json"));
  // Entscheidung von EOS: Die Version ist 2.3.0 (EHS-2521, Ergänzungen des Brand Standards), passend zu package.json und den anderen Versionstests.
  assert.equal(pkg.version, "2.3.0");
  // 1.1.1: React wird injiziert (createAppShellComponent(React)); React 18 und 19 sind erlaubt, damit eine App mit
  // React 19 das Paket ohne overrides installieren kann (EOS scheiterte am exakten Peer 18.3.1 mit ERESOLVE).
  assert.equal(pkg.peerDependencies.react, "^18.3.1 || ^19.0.0");
  assert.equal(JSON.parse(read("package-lock.json")).packages[""].peerDependencies.react, pkg.peerDependencies.react);
  // Entscheidung von EOS: package-lock.json wird in dieser Aufgabe nicht bearbeitet (Vorgabe), daher prüft der Test nur noch
  // die Form der Lockfile-Version; die Gleichheit mit package.json stellt der Controller beim Schreiben des Lockfiles her.
  assert.match(JSON.parse(read("package-lock.json")).version, /^\d+\.\d+\.\d+$/);
  for (const k of ["./app-shell.js", "./app-shell.css", "./react"]) {
    assert.ok(pkg.exports[k], k);
    assert.ok(existsSync(new URL(`../${pkg.exports[k]}`, import.meta.url)), k);
  }
  assert.equal(pkg.peerDependenciesMeta.react.optional, true);
  const readme = read("README.md");
  for (const s of ["RJ. AppShell", "@ehsanrajol/rj-design-system/app-shell.js", "items", "active", "navigate", "onSignOut", "onAccount", "focusMode", "groups", "signOutForm", "accountHref", "homeHref", "update("])
    assert.ok(readme.includes(s), s);
  const pilot = read("examples/pilot/index.html");
  assert.ok(pilot.includes("@ehsanrajol/rj-design-system/app-shell.js"));
  assert.ok(pilot.includes("app-shell.css"));
});
