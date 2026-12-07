// EHS-2366: page templates (dashboard, list with detail, form, settings). Synthetic data only.
// Entscheidung von EOS: Browser checks (axe, tab order, focus, widths 320 to 1440, light and dark, reduced motion) run in the harness of browser/, which finds the
// pages by itself; this file checks that the pages are found and covers the logic with a fake document.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { validateItem } from "../scripts/build.mjs";
import { THEMES, WIDTHS, examplePages } from "../browser/pages.mjs";
import {
  TEMPLATE_META, buildDashboard, buildFormPage, buildListDetail, buildSettings, createEntryList, createProfileForm, matchEntries, mount, readParams, sampleEntries,
} from "../examples/templates/templates.js";
import { FakeDocument, FakeNode } from "./fake-dom.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const pkg = JSON.parse(read("package.json"));
const fresh = () => ({ document: new FakeDocument() });
const text = (n) => n.textContent + n.children.map(text).join("");
const byId = (root, id) => root.all().find((n) => n.getAttribute("id") === id);
const byTag = (root, tag) => root.all().filter((n) => n.tag === tag);
const PAGES = ["dashboard", "list-detail", "form", "settings"];

test("templates-core exist", () => {
  assert.ok(pkg.files.includes("examples/"));
  const found = examplePages();
  for (const name of PAGES) {
    assert.ok(existsSync(new URL(`../examples/templates/${name}.html`, import.meta.url)), name);
    assert.ok(found.includes(`/examples/templates/${name}.html`), `${name} is found by the harness`);
    const html = read(`examples/templates/${name}.html`);
    assert.match(html, /<html lang="en"/);
    assert.match(html, /<div id="app"><\/div>/);
    assert.match(html, /name="viewport"/);
    assert.match(html, /templates\.css/);
    assert.ok(!/<main/.test(html), "the layout renders the only main landmark");
  }
  assert.ok(existsSync(new URL("../examples/templates/templates.css", import.meta.url)));
  assert.ok(THEMES.includes("light") && THEMES.includes("dark"));
  assert.ok(WIDTHS.includes(320) && WIDTHS.includes(1440));
});

test("templates-core metadata", () => {
  assert.deepEqual(TEMPLATE_META.map((m) => m.id), PAGES);
  const doc = read("docs/templates.md");
  for (const item of TEMPLATE_META) {
    assert.deepEqual(validateItem(item), [], item.id);
    assert.ok(doc.includes(`## ${item.id}\n`), `docs/templates.md has a section for ${item.id}`);
    for (const key of ["purpose", "uxWriting"]) assert.ok(doc.includes(item[key]), `${item.id} ${key} in the docs`);
    assert.ok(doc.includes(item.accessibility.keyboard), `${item.id} keyboard in the docs`);
  }
  // A missing field fails.
  const { purpose, ...noPurpose } = TEMPLATE_META[0];
  assert.deepEqual(validateItem(noPurpose), ['meta item dashboard: missing or empty "purpose"']);
  const { keyboard, ...accessibility } = TEMPLATE_META[1].accessibility;
  assert.deepEqual(validateItem({ ...TEMPLATE_META[1], accessibility }), ['meta item list-detail: missing or empty "accessibility.keyboard"']);
  assert.deepEqual(validateItem({ ...TEMPLATE_META[2], dont: [] }), ['meta item form: missing or empty "dont"']);
  assert.deepEqual(validateItem({ ...TEMPLATE_META[3], uxWriting: " " }), ['meta item settings: missing or empty "uxWriting"']);
});

test("templates-core content lengths", () => {
  for (const [rows, expected] of [[0, 0], [1, 1], [200, 200]]) {
    const dashboard = buildDashboard({ rows }, fresh());
    assert.equal(dashboard.element.all().filter((n) => n.tag === "td" && n.getAttribute("data-label") === "Name").length, rows);
    const page = buildListDetail({ rows }, fresh());
    assert.equal(page.list.list.children.length, expected);
    assert.match(page.list.count.textContent, new RegExp(`^${expected} of ${expected} entries$`));
  }
  assert.match(text(buildDashboard({ rows: 0 }, fresh()).element), /No entries yet\. Add one to see it here\./);
  assert.match(text(buildListDetail({ rows: 0 }, fresh()).element), /No entries yet/);
  assert.match(text(buildDashboard({ state: "loading" }, fresh()).element), /Loading dashboard/);
  assert.match(text(buildDashboard({ state: "empty" }, fresh()).element), /Nothing to show yet/);
  const failed = buildDashboard({ state: "error" }, fresh());
  assert.match(text(failed.element), /Something went wrong/);
  byTag(failed.element, "button").find((b) => /Try again/.test(text(b))).emit("click");
  assert.match(text(failed.element), /Recent entries/);

  // Long English and German titles are part of the default data and wrap (rule in templates.css).
  const [, long, german] = sampleEntries(3);
  assert.ok(long.name.length > 120 && german.name.length > 120 && /Donaudampf/.test(german.name));
  assert.match(read("examples/templates/templates.css"), /\.rj-page \*\s*\{\s*overflow-wrap: anywhere/);
  assert.equal(sampleEntries(0).length, 0);
  assert.equal(sampleEntries(200).length, 200);
  assert.equal(new Set(sampleEntries(200).map((e) => e.id)).size, 200);

  // Every page builds and mounts into #app, with and without parameters.
  for (const build of [buildDashboard, buildListDetail, buildFormPage, buildSettings]) {
    const doc = new FakeDocument();
    doc.documentElement = new FakeNode("html");
    const app = new FakeNode("div");
    doc.getElementById = (id) => (id === "app" ? app : null);
    const page = mount(build, { document: doc, search: "?theme=light&rows=3" });
    assert.equal(doc.documentElement.getAttribute("data-theme"), "light");
    assert.deepEqual(app.children, [page.element]);
    page.destroy();
  }
  assert.deepEqual(readParams("?rows=200&theme=light&state=empty"), { theme: "light", state: "empty", rows: 200 });
  for (const bad of ["?rows=501", "?rows=-1", "?rows=abc", "?rows=1.5", "?rows=", ""]) assert.equal(readParams(bad).rows, undefined, bad);
});

test("form states", () => {
  // Error case: empty required fields.
  FakeNode.active = null;
  let saved = null;
  const profile = createProfileForm({ onSuccess: (values) => (saved = values) }, fresh());
  const { form } = profile;
  const control = (id) => byId(profile.element, id);
  form.element.emit("submit");
  assert.equal(saved, null);
  assert.equal(form.summary.element.hasAttribute("hidden"), false);
  assert.equal(byTag(form.summary.element, "a").length, 3);
  assert.equal(FakeNode.active, control("tpl-name"), "focus on the first field with an error");
  for (const id of ["tpl-name", "tpl-email", "tpl-agree"]) assert.equal(control(id).getAttribute("aria-invalid"), "true", id);
  assert.equal(control("tpl-note").getAttribute("aria-invalid"), null, "the optional field is fine");
  assert.notEqual(text(byId(profile.element, "tpl-name-error")).trim(), "");
  assert.equal(profile.status.children.length, 0);

  // Inline validation: a filled invalid field shows its error on blur, a corrected one loses it.
  control("tpl-name").value = "x";
  control("tpl-name").emit("blur");
  assert.equal(control("tpl-name").getAttribute("aria-invalid"), "true");
  control("tpl-name").value = "Sample Person";
  control("tpl-name").emit("blur");
  assert.equal(control("tpl-name").getAttribute("aria-invalid"), null);
  const other = createProfileForm({}, fresh());
  byId(other.element, "tpl-email").emit("blur");
  assert.equal(byId(other.element, "tpl-email").getAttribute("aria-invalid"), null, "an empty field is not flagged on blur");
  byId(other.element, "tpl-email").value = "not-an-email";
  byId(other.element, "tpl-email").emit("blur");
  assert.equal(byId(other.element, "tpl-email").getAttribute("aria-invalid"), "true");

  // Success case.
  control("tpl-email").value = "person@example.test";
  control("tpl-agree").checked = true;
  form.element.emit("submit");
  assert.deepEqual(saved, { name: "Sample Person", email: "person@example.test", note: "", agree: true });
  assert.equal(form.summary.element.hasAttribute("hidden"), true);
  assert.equal(profile.status.children.length, 1);
  assert.equal(profile.status.children[0].getAttribute("role"), "status");
  assert.match(text(profile.status), /Profile saved/);
});

test("list-detail search", () => {
  // Every element is checked: an empty first element does not hide a valid later one.
  const entries = ["", null, {}, { name: "" }, { name: "Alpha" }, undefined, { name: "alphabet", owner: 5 }, { summary: "ALPHA beta" }];
  assert.deepEqual(matchEntries(entries, "al").map((e) => e.name ?? e.summary), ["Alpha", "alphabet", "ALPHA beta"]);
  assert.equal(matchEntries(entries, "  AL ").length, 3);
  assert.equal(matchEntries(entries, "").length, entries.length);
  assert.equal(matchEntries(entries, undefined).length, entries.length);
  assert.deepEqual(matchEntries(entries, "zzz"), []);
  assert.deepEqual(matchEntries(undefined, "a"), []);

  const picked = [];
  const list = createEntryList({ entries: [{ name: "" }, { name: "Valid entry", owner: "Owner 9" }], onSelect: (e) => picked.push(e) }, fresh());
  assert.match(text(list.list), /Untitled entry/);
  assert.equal(list.setQuery("valid").length, 1);
  assert.match(list.count.textContent, /^1 of 2 entries$/);
  assert.match(text(list.list), /Valid entry/);

  // No match: the empty state names the next step and the button restores the list.
  const data = sampleEntries(12);
  const page = createEntryList({ entries: data, onSelect: (e) => picked.push(e) }, fresh());
  assert.equal(page.list.children.length, 12);
  const ids = byTag(page.list, "button").map((b) => b.getAttribute("data-id"));
  assert.equal(new Set(ids).size, 12, "entry buttons differ within their first 80 characters (harness keyboard spec)");
  page.control.value = "zzz";
  page.control.emit("input");
  assert.equal(page.list.children.length, 0);
  assert.match(page.count.textContent, /^0 of 12 entries$/);
  const shown = text(page.element);
  assert.match(shown, /No entries match your search/);
  const clear = byTag(page.element, "button").find((b) => /Clear search/.test(text(b)));
  assert.ok(clear, "a next step is offered");
  clear.emit("click");
  assert.equal(page.control.value, "");
  assert.equal(page.list.children.length, 12);
  assert.equal(FakeNode.active, page.control, "focus returns to the search field");
  assert.doesNotMatch(text(page.element), /No entries match/);

  // Search by owner, selection marks the entry.
  page.control.value = "OWNER 2";
  page.control.emit("input");
  assert.match(page.count.textContent, /^3 of 12 entries$/);
  const first = byTag(page.list, "button")[0];
  first.emit("click");
  assert.equal(picked.at(-1), data[1]);
  assert.equal(byTag(page.list, "button")[0].getAttribute("aria-current"), "true");

  // The page shows the details of the selected entry; before that, a hint.
  const ld = buildListDetail({ rows: 12 }, fresh());
  assert.match(text(ld.detail), /Select an entry from the list\./);
  byTag(ld.list.list, "button")[0].emit("click");
  assert.match(text(ld.detail), /Owner: Owner 1/);
});

// ---- EHS-2367: states, sign-in, landing ----
import { STATES_META, buildLanding, buildSignIn, buildStates, createSignInForm } from "../examples/templates/templates.js";

const PAGES_567 = ["states", "sign-in", "landing"];

test("templates-states exist", () => {
  const found = examplePages();
  for (const name of PAGES_567) {
    assert.ok(existsSync(new URL(`../examples/templates/${name}.html`, import.meta.url)), name);
    assert.ok(found.includes(`/examples/templates/${name}.html`), `${name} is found by the harness`);
    const html = read(`examples/templates/${name}.html`);
    assert.match(html, /<html lang="en"/);
    assert.match(html, /<div id="app"><\/div>/);
    assert.match(html, /templates\.css/);
    assert.ok(!/<main/.test(html));
  }
});

test("templates-states metadata", () => {
  assert.deepEqual(STATES_META.map((m) => m.id), PAGES_567);
  const doc = read("docs/templates.md");
  for (const item of STATES_META) {
    assert.deepEqual(validateItem(item), [], item.id);
    assert.ok(doc.includes(`## ${item.id}\n`), item.id);
    for (const key of ["purpose", "uxWriting"]) assert.ok(doc.includes(item[key]), `${item.id} ${key} in the docs`);
    assert.ok(doc.includes(item.accessibility.keyboard), `${item.id} keyboard in the docs`);
  }
  const { purpose, ...noPurpose } = STATES_META[0];
  assert.deepEqual(validateItem(noPurpose), ['meta item states: missing or empty "purpose"']);
});

test("templates-states content lengths", () => {
  for (const rows of [0, 1, 200]) {
    const page = buildLanding({ rows }, fresh());
    assert.equal(page.element.all().filter((n) => n.tag === "h3").length, rows);
    if (rows === 0) assert.match(text(page.element), /Projects follow soon/);
  }
  const long = text(buildLanding({ rows: 3 }, fresh()).element);
  assert.match(long, /Donaudampf/);
  assert.match(long, /A very long synthetic entry title/);
  for (const build of [buildStates, buildSignIn, buildLanding]) {
    const doc = new FakeDocument();
    doc.documentElement = new FakeNode("html");
    const app = new FakeNode("div");
    doc.getElementById = (id) => (id === "app" ? app : null);
    const page = mount(build, { document: doc, search: "?theme=light&rows=2" });
    assert.deepEqual(app.children, [page.element]);
    page.destroy();
  }
});

test("sign-in errors", () => {
  FakeNode.active = null;
  let values = null;
  const signIn = createSignInForm({ onSignIn: (v) => (values = v) }, fresh());
  const control = (id) => byId(signIn.element, id);
  signIn.form.element.emit("submit");
  assert.equal(values, null);
  assert.equal(FakeNode.active, control("tpl-signin-email"), "focus on the first field with an error");
  assert.match(text(byId(signIn.element, "tpl-signin-email-error")), /Enter your email address\./);
  assert.match(text(byId(signIn.element, "tpl-signin-password-error")), /Enter your password\./);
  assert.equal(signIn.form.summary.element.hasAttribute("hidden"), false);

  // Only the password is missing: focus goes to it.
  control("tpl-signin-email").value = "person@example.test";
  signIn.form.element.emit("submit");
  assert.equal(FakeNode.active, control("tpl-signin-password"));
  assert.equal(control("tpl-signin-email").getAttribute("aria-invalid"), null);

  // Success path with synthetic values.
  control("tpl-signin-password").value = "synthetic-password";
  signIn.form.element.emit("submit");
  assert.deepEqual(values, { email: "person@example.test", password: "synthetic-password" });
  assert.equal(signIn.form.summary.element.hasAttribute("hidden"), true);
  assert.match(text(signIn.status), /Signed in/);
});

test("states page", () => {
  const view = (state) => buildStates({ state }, fresh());
  const empty = view("empty");
  assert.match(text(empty.element), /No projects yet/);
  assert.ok(byTag(empty.element, "button").some((b) => /Create project/.test(text(b))), "next step in the empty state");
  assert.match(text(view(undefined).element), /No projects yet/);
  assert.match(text(view("nonsense").element), /No projects yet/);
  const loading = view("loading");
  assert.match(text(loading.element), /Loading your projects/);
  assert.equal(loading.host.getAttribute("data-state"), "loading");
  const failed = view("error");
  assert.match(text(failed.element), /could not be loaded/);
  byTag(failed.element, "button").find((b) => /Try again/.test(text(b))).emit("click");
  assert.equal(failed.host.getAttribute("data-state"), "loading", "the retry leads to the loading state");
  // Every state links to the others.
  const hrefs = byTag(empty.element, "a").map((a) => a.getAttribute("href"));
  for (const s of ["empty", "loading", "error"]) assert.ok(hrefs.includes(`?state=${s}`), s);
  assert.match(read("src/composites.css"), /prefers-reduced-motion: reduce\) \{\s*\.rj-skeleton__line/);
});

test("templates are documented and use only existing building blocks", () => {
  const doc = read("docs/templates.md");
  for (const heading of ["What you can change", "What stays fixed", "Open"]) assert.ok(doc.includes(`## ${heading}`), heading);
  const source = read("examples/templates/templates.js");
  for (const line of source.split("\n").filter((l) => l.startsWith("import "))) assert.match(line, /from "\.\.\/\.\.\/src\/[\w-]+\.js"/);
  assert.ok(!read("README.md").includes("examples/templates"), "README.md stays unchanged");
});
