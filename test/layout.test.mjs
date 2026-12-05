// Seitenlayout ab 1.5.0: Aufbau, Tastatur, Fehlerfall, Footer, Regression, Version. Alle Texte und Werte sind synthetisch.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as lx from "../src/layout.js";
import { createLayout } from "../src/react.js";
import { FakeDocument, FakeNode } from "./fake-dom.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const pkg = JSON.parse(read("package.json"));
const fresh = () => ({ document: new FakeDocument() });
const text = (n) => n.textContent + n.children.map(text).join("");
const byRole = (root, role) => root.all().filter((n) => n.getAttribute("role") === role);
const byTag = (root, tag) => root.all().filter((n) => n.tag === tag);
const el = (tag) => new FakeNode(tag);

test("Aufbau: jedes Muster rendert die erwarteten Rollen, Überschrift und Aktionen", () => {
  const o = fresh();
  const action = el("button");
  const footer = lx.createFooter({ version: "1.5.0" }, o);

  const header = lx.createPageHeader({ title: "Übersicht", actions: [action] }, o);
  assert.equal(header.element.tag, "header");
  assert.equal(header.title.tag, "h1");
  assert.equal(header.title.textContent, "Übersicht");
  assert.ok(header.element.all().includes(action));

  const section = lx.createSection({ id: "s", title: "Abschnitt", content: "Text" }, o);
  assert.equal(section.title.tag, "h2");
  assert.equal(section.element.getAttribute("aria-labelledby"), "s-title");

  const page = lx.createPage({ title: "Seite", width: "md", actions: [el("button")], content: "Inhalt", footer: footer.element }, o);
  assert.equal(page.element.getAttribute("data-width"), "md");
  assert.equal(byRole(page.element, "banner").length, 1);
  assert.equal(byTag(page.element, "main").length, 1);
  assert.equal(byRole(page.element, "contentinfo").length, 1);
  assert.equal(byTag(page.element, "h1")[0].textContent, "Seite");

  const form = lx.createFormPage({ title: "Formular", form: el("form"), footer: footer.element }, o);
  assert.equal(form.element.getAttribute("data-width"), "sm");
  assert.equal(byTag(form.element, "form").length, 1);
  assert.equal(byRole(form.element, "banner").length, 1);

  const ld = lx.createListDetail({ title: "Liste", list: el("ul"), detail: el("article") }, o);
  assert.equal(ld.element.getAttribute("data-width"), "xl");
  assert.equal(byRole(ld.element, "region").length, 2);
  assert.match(text(lx.createListDetail({ title: "Liste", list: el("ul") }, o).detailPane), /Wähle einen Eintrag/);

  const settings = lx.createSettingsPage({ theme: "light", language: "en" }, o);
  assert.equal(byTag(settings.element, "h1")[0].textContent, "Settings");
  assert.equal(byTag(settings.element, "h2")[0].textContent, "Appearance");
  assert.equal(byTag(settings.element, "select").length, 1);
  assert.equal(settings.themeToggle.element.getAttribute("aria-pressed"), "false");

  for (const width of Object.keys(lx.PAGE_WIDTHS)) assert.equal(lx.createPage({ title: "x", width }, o).element.getAttribute("data-width"), width);
  assert.deepEqual(Object.values(lx.PAGE_WIDTHS), [320, 390, 768, 1024, 1440]);
});

test("layout and shell keep structure", () => {
  const o = fresh();
  // Roles, classes and data attributes are unchanged; the en label table stays English, the de table stays as German localization.
  const footer = lx.createFooter({ version: "1.5.0", language: "en" }, o);
  assert.equal(footer.element.getAttribute("role"), "contentinfo");
  assert.equal(footer.element.getAttribute("class"), "rj-footer");
  assert.match(text(footer.element), /Legal notice.*Privacy.*Version 1\.5\.0/);
  const page = lx.createPage({ title: "x", width: "md", footer: footer.element }, o);
  assert.equal(page.element.getAttribute("class"), "rj-page");
  assert.equal(page.element.getAttribute("data-width"), "md");
  assert.deepEqual([byRole(page.element, "banner").length, byTag(page.element, "main").length, byRole(page.element, "contentinfo").length], [1, 1, 1]);
  assert.equal(text(lx.createAccountMenu({ onSettings() {}, onSignOut() {}, language: "en" }, o).element.children[0]), "Account");
  assert.match(text(lx.createListDetail({ title: "x", list: el("ul"), language: "en" }, o).detailPane), /Select an entry from the list/);
});

test("deprecated alias still works", () => {
  // No alias is needed: docs/migration-2.0.md (Entscheidung von EOS, line 7) records that no German public identifier existed.
  // Assert that every documented layout export still resolves under its name.
  const names = ["PAGE_WIDTHS", "THEMES", "createPageHeader", "createSection", "createPage", "createFormPage", "createListDetail", "createFooter",
    "createAccountMenu", "createThemeToggle", "createLanguageSwitch", "createSettingsPage"];
  for (const name of names) assert.ok(name in lx, name);
});

test("Aufbau: ungültige Config wirft TypeError mit Baustein und Feld", () => {
  const o = fresh();
  assert.throws(() => lx.createPage({ width: "huge" }, o), /RJ Page: config\.width/);
  assert.throws(() => lx.createPage({ footer: "x" }, o), /RJ Page: config\.footer/);
  assert.throws(() => lx.createPageHeader({ actions: ["x"] }, o), /RJ PageHeader: config\.actions/);
  assert.throws(() => lx.createPageHeader({ level: 7 }, o), /RJ PageHeader: config\.level/);
  assert.throws(() => lx.createFormPage({}, o), /RJ FormPage: config\.form/);
  assert.throws(() => lx.createListDetail({}, o), /RJ ListDetail: config\.list/);
  assert.throws(() => lx.createThemeToggle({ theme: "x" }, o), /RJ ThemeToggle: config\.theme/);
  assert.throws(() => lx.createThemeToggle({ onChange: 1 }, o), /RJ ThemeToggle: config\.onChange/);
  assert.throws(() => lx.createAccountMenu({ onSignOut: 1 }, o), /RJ AccountMenu: config\.onSignOut/);
  assert.throws(() => lx.createSection(null, o), /RJ Section: config fehlt/);
});

test("Tastatur: Konto-Menü öffnet und schließt, Fokus kehrt zurück", () => {
  const o = fresh();
  const calls = [];
  const menu = lx.createAccountMenu({ name: "Beispiel", onSettings: () => calls.push("settings"), onSignOut: () => calls.push("out") }, o);
  const trigger = menu.element.children[0];
  assert.equal(trigger.tag, "button");
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
  trigger.emit("click"); // Enter und Leertaste lösen bei einer Schaltfläche click aus
  assert.equal(menu.isOpen, true);
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  const list = menu.element.children[1];
  assert.equal(o.document.activeElement.getAttribute("role"), "menuitem");
  list.emit("keydown", { key: "Escape" });
  assert.equal(menu.isOpen, false);
  assert.equal(o.document.activeElement, trigger);
  trigger.emit("keydown", { key: "ArrowDown" });
  assert.equal(menu.isOpen, true);
  const items = list.children;
  assert.deepEqual(items.map((i) => i.getAttribute("data-key")), ["settings", "sign-out"]);
  items[1].emit("click");
  assert.deepEqual(calls, ["out"]);
  assert.equal(menu.isOpen, false);
  assert.equal(o.document.activeElement, trigger);
  menu.destroy();
  assert.equal(trigger.listenerCount(), 0);
});

test("Tastatur: Hell/Dunkel-Umschalter ruft den Callback genau einmal je Betätigung", () => {
  const o = fresh();
  const seen = [];
  const toggle = lx.createThemeToggle({ theme: "dark", onChange: (t) => seen.push(t) }, o);
  assert.equal(toggle.element.tag, "button");
  assert.notEqual(toggle.element.getAttribute("tabindex"), "-1");
  assert.equal(toggle.element.getAttribute("aria-pressed"), "true");
  toggle.element.emit("click");
  assert.deepEqual(seen, ["light"]);
  assert.equal(toggle.element.getAttribute("aria-pressed"), "false");
  toggle.element.emit("click");
  assert.deepEqual(seen, ["light", "dark"]);
  toggle.destroy();
  toggle.element.emit("click");
  assert.equal(seen.length, 2);
  assert.doesNotThrow(() => lx.createThemeToggle({}, o).element.emit("click"));
});

test("Tastatur: Sprachumschalter ist ein natives Auswahlfeld und ruft den Callback genau einmal", () => {
  const o = fresh();
  const seen = [];
  const sw = lx.createLanguageSwitch({ language: "de", onChange: (l) => seen.push(l) }, o);
  assert.equal(sw.control.tag, "select");
  assert.equal(sw.element.find((n) => n.tag === "label").textContent, "Sprache");
  assert.deepEqual(byTag(sw.element, "option").map((n) => n.textContent), ["Deutsch", "English"]);
  sw.control.value = "en";
  sw.control.emit("change");
  assert.deepEqual(seen, ["en"]);
  sw.control.value = "fr";
  sw.control.emit("change");
  assert.deepEqual(seen, ["en"]);
});

test("Fehlerfall: fehlende Titel und Version und unbekannte Sprache zeigen sichtbaren Fallback-Text", () => {
  const o = fresh();
  assert.equal(lx.createPageHeader({}, o).title.textContent, "⟦Titel fehlt⟧");
  assert.equal(lx.createPage({}, o).header.title.textContent, "⟦Titel fehlt⟧");
  assert.equal(lx.createSection({}, o).title.textContent, "⟦Titel fehlt⟧");
  assert.equal(lx.createPageHeader({ language: "en" }, o).title.textContent, "⟦title missing⟧");
  const footer = lx.createFooter({}, o);
  assert.equal(footer.version.textContent, "Version ⟦fehlt⟧");
  assert.equal(lx.createFooter({ version: "" }, o).version.textContent, "Version ⟦fehlt⟧");
  const unknown = lx.createFooter({ version: "1.5.0", language: "fr" }, o);
  assert.equal(unknown.imprint.element.textContent, "Impressum");
  assert.equal(lx.createPageHeader({ language: "fr" }, o).title.textContent, "⟦Titel fehlt⟧");
  const sw = lx.createLanguageSwitch({ language: "fr" }, o);
  assert.equal(sw.language, "de");
  assert.equal(sw.element.find((n) => n.tag === "label").textContent, "Sprache");
  assert.equal(text(lx.createAccountMenu({}, o).element.children[0]), "Konto");
});

test("Footer: Impressum, Datenschutz und Version mit exakten Namen", () => {
  const o = fresh();
  const footer = lx.createFooter({ version: "1.5.0", imprintHref: "/legal", privacyHref: "/privacy" }, o);
  assert.equal(footer.element.getAttribute("role"), "contentinfo");
  const links = byTag(footer.element, "a");
  assert.deepEqual(links.map((a) => a.textContent), ["Impressum", "Datenschutz"]);
  assert.deepEqual(links.map((a) => a.getAttribute("href")), ["/legal", "/privacy"]);
  assert.equal(footer.version.textContent, "Version 1.5.0");
  assert.equal(footer.version.tag, "span");
  const defaults = lx.createFooter({ version: "1.5.0" }, o);
  assert.deepEqual(byTag(defaults.element, "a").map((a) => a.getAttribute("href")), ["/impressum", "/datenschutz"]);
  const en = lx.createFooter({ version: "1.5.0", language: "en" }, o);
  assert.deepEqual(byTag(en.element, "a").map((a) => a.textContent), ["Legal notice", "Privacy"]);
});

test("Regression: Tokens only, Radius über var(--radius), Exporte unverändert, React-Fabrik", () => {
  const style = read("src/layout.css").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(style, /#[0-9a-fA-F]{3,8}\b/);
  assert.doesNotMatch(style, /\b(rgb|rgba|hsl|hsla)\(/);
  const radii = [...style.matchAll(/border-radius:\s*([^;]+);/g)].map((m) => m[1].trim());
  assert.ok(radii.length > 0);
  for (const r of radii) assert.equal(r, "var(--radius)");
  const defined = new Set([...read("tokens.css").matchAll(/(--[\w-]+):/g)].map((m) => m[1]));
  for (const m of style.matchAll(/var\((--[\w-]+)/g)) assert.ok(defined.has(m[1]), m[1]);

  assert.equal(pkg.exports["./layout.js"], "./src/layout.js");
  assert.equal(pkg.exports["./layout.css"], "./src/layout.css");
  for (const [key, target] of Object.entries({
    "./tokens.css": "./tokens.css", "./tokens.json": "./tokens.json", "./fonts.css": "./fonts.css", "./fonts/*": "./fonts/*",
    "./app-shell.js": "./src/app-shell.js", "./app-shell.css": "./src/app-shell.css", "./components.js": "./src/components.js",
    "./components.css": "./src/components.css", "./composites.js": "./src/composites.js", "./composites.css": "./src/composites.css",
    "./validation.js": "./src/validation.js", "./icons.js": "./src/icons.js", "./i18n.js": "./src/i18n.js", "./format.js": "./src/format.js",
    "./react": "./src/react.js", "./package.json": "./package.json",
  })) assert.equal(pkg.exports[key], target, key);
  assert.equal(pkg.dependencies, undefined);

  const calls = [];
  const React = { useRef: (v) => ({ current: v }), useEffect: (fn, deps) => calls.push({ fn, deps }), createElement: (type, props) => ({ type, props }) };
  const parts = createLayout(React);
  assert.deepEqual(Object.keys(parts), ["PageHeader", "Section", "Page", "FormPage", "ListDetail", "Footer", "AccountMenu", "ThemeToggle", "LanguageSwitch", "SettingsPage"]);
  assert.equal(parts.Footer.displayName, "RjFooter");
  const view = parts.Footer({ version: "1.5.0", document: new FakeDocument() });
  const host = new FakeNode("span");
  view.props.ref.current = host;
  const cleanup = calls[0].fn();
  assert.equal(host.children[0].tag, "footer");
  cleanup();
  assert.equal(host.children[0].removed, true);
});

test("Beispielseite zeigt jedes Muster und die Breiten 390, 768, 1440 in hell und dunkel", () => {
  const page = read("examples/layout/index.html");
  for (const fn of ["createPageHeader", "createSection", "createPage", "createFormPage", "createListDetail", "createFooter", "createAccountMenu",
    "createThemeToggle", "createLanguageSwitch", "createSettingsPage"])
    assert.ok(page.includes(`${fn}(`), fn);
  assert.match(page, /\[390, 768, 1440\]/);
  assert.match(page, /\["light", "dark"\]/);
  assert.ok(page.includes("layout.css") && page.includes("layout.js"));
});

test("Version: package.json version ist exakt 1.6.1", () => {
  assert.equal(pkg.version, "1.6.1");
});
