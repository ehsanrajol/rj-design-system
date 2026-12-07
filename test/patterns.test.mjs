// EHS-2368: seven use-case patterns, their exports and the migration note. Synthetic data only.
// Entscheidung von EOS: Browser checks (axe, tab order, focus, widths 320 to 1440, light and dark, reduced motion, snapshots) run in the harness of browser/, which finds the
// pages by itself; this file checks that the pages are found and covers the logic with a fake document. The browser results stay offen until the first browser run.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { validateItem } from "../scripts/build.mjs";
import { CONTRACT_VERSION } from "../src/contract.js";
import { THEMES, WIDTHS, examplePages } from "../browser/pages.mjs";
import { STATES_META, TEMPLATE_META, sampleEntries } from "../examples/templates/templates.js";
import {
  MAX_HINT_STEPS, PATTERN_META, buildNotificationTodo, buildOwnerApproval, buildSearchNoResults, createAsyncSave, createFirstUseHint, createIrreversibleAction,
  createNotificationTodo, createOwnerApproval, createValidatedForm, mount,
} from "../examples/patterns/patterns.js";
import { FakeDocument, FakeNode } from "./fake-dom.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const pkg = JSON.parse(read("package.json"));
const docs = read("docs/patterns.md");
const IDS = ["confirm-irreversible", "inline-validation", "async-save", "search-no-results", "first-use-hint", "notification-todo", "owner-approval"];
const TEMPLATE_IDS = [...TEMPLATE_META, ...STATES_META].map((m) => m.id);
const fresh = () => ({ document: new FakeDocument() });
const timers = () => ({ document: new FakeDocument(), setTimeout: () => 1, clearTimeout() {} });
const tick = () => new Promise((resolve) => setImmediate(resolve));
const text = (n) => n.textContent + n.children.map(text).join("");
const byId = (root, id) => root.all().find((n) => n.getAttribute("id") === id);
const byTag = (root, tag) => root.all().filter((n) => n.tag === tag);
const button = (root, label) => byTag(root, "button").find((b) => text(b).trim() === label);

test("patterns exist", () => {
  assert.ok(pkg.files.includes("examples/"));
  const found = examplePages();
  assert.deepEqual(PATTERN_META.map((m) => m.id), IDS);
  for (const id of IDS) {
    assert.ok(existsSync(new URL(`../examples/patterns/${id}.html`, import.meta.url)), id);
    assert.ok(found.includes(`/examples/patterns/${id}.html`), `${id} is found by the harness`);
    const html = read(`examples/patterns/${id}.html`);
    assert.match(html, /<html lang="en"/);
    assert.match(html, /<div id="app"><\/div>/);
    assert.match(html, /name="viewport"/);
    assert.match(html, /patterns\.css/);
    assert.ok(!/<main/.test(html), "the layout renders the only main landmark");
    assert.ok(docs.includes(`## ${id}\n`), `docs/patterns.md describes ${id}`);
    assert.ok(docs.includes(`examples/patterns/${id}.html`), `${id} page named in the docs`);
  }
  assert.equal(found.filter((p) => p.startsWith("/examples/patterns/")).length, 7);
  assert.ok(THEMES.includes("light") && THEMES.includes("dark"));
  assert.ok(WIDTHS.includes(320) && WIDTHS.includes(1440));
});

test("patterns metadata", () => {
  for (const item of PATTERN_META) {
    assert.equal(item.kind, "pattern");
    assert.deepEqual(validateItem(item), [], item.id);
    for (const key of ["purpose", "uxWriting", "adapt"]) assert.ok(docs.includes(item[key]), `${item.id} ${key} in the docs`);
    assert.ok(docs.includes(item.accessibility.keyboard), `${item.id} keyboard in the docs`);
    assert.ok(item.adapt.trim() !== "", `${item.id} has an adaptation guide`);
  }
  // A missing field fails.
  const { purpose, ...noPurpose } = PATTERN_META[0];
  assert.deepEqual(validateItem(noPurpose), ['meta item confirm-irreversible: missing or empty "purpose"']);
  const { keyboard, ...accessibility } = PATTERN_META[1].accessibility;
  assert.deepEqual(validateItem({ ...PATTERN_META[1], accessibility }), ['meta item inline-validation: missing or empty "accessibility.keyboard"']);
  assert.deepEqual(validateItem({ ...PATTERN_META[2], dont: [] }), ['meta item async-save: missing or empty "dont"']);
  assert.deepEqual(validateItem({ ...PATTERN_META[3], uxWriting: " " }), ['meta item search-no-results: missing or empty "uxWriting"']);
  assert.deepEqual(validateItem({ ...PATTERN_META[4], since: "" }), ['meta item first-use-hint: missing or empty "since"']);
  assert.deepEqual(validateItem({ ...PATTERN_META[5], states: undefined }), ['meta item notification-todo: missing or empty "states"']);
  assert.deepEqual(validateItem({ ...PATTERN_META[6], id: "" }), ['meta item (no id): missing or empty "id"']);
});

test("patterns harness", () => {
  // The harness walks examples/**/*.html, so every pattern page is registered without a spec entry; its results are listed as open until a browser run.
  const found = examplePages();
  for (const id of IDS) assert.ok(found.includes(`/examples/patterns/${id}.html`), id);
  assert.match(docs, /axe \(WCAG 2\.2 AA\), tab order, focus, widths 320 to 1440, light and dark and reduced motion are offen/);
  assert.match(docs, /Snapshots: .*offen/);
  assert.match(docs, /Screen reader pass .*offen/);
  const css = read("examples/patterns/patterns.css");
  assert.ok(!/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i.test(css), "tokens only, no fixed colour values");
  // Every page mounts into #app, with and without parameters.
  for (const build of [buildSearchNoResults, buildNotificationTodo, buildOwnerApproval]) {
    const doc = new FakeDocument();
    doc.documentElement = new FakeNode("html");
    const app = new FakeNode("div");
    doc.getElementById = (id) => (id === "app" ? app : null);
    const page = mount(build, { document: doc, search: "?theme=light&rows=3" });
    assert.equal(doc.documentElement.getAttribute("data-theme"), "light");
    assert.deepEqual(app.children, [page.element]);
    page.destroy();
  }
});

test("patterns content lengths", () => {
  // Search: 0, 1 and 200 entries; long English and German titles.
  for (const rows of [0, 1, 200]) {
    const page = buildSearchNoResults({ rows }, fresh());
    assert.equal(page.list.list.children.length, rows);
    assert.match(page.list.count.textContent, new RegExp(`^${rows} of ${rows} entries$`));
  }
  assert.match(text(buildSearchNoResults({ rows: 0 }, fresh()).element), /No entries yet/);
  const [, long, german] = sampleEntries(3);
  assert.ok(long.name.length > 120 && german.name.length > 120 && /Donaudampf/.test(german.name));
  assert.match(text(buildSearchNoResults({ rows: 3 }, fresh()).element), /Donaudampf/);
  assert.match(read("examples/templates/templates.css"), /\.rj-page \*\s*\{\s*overflow-wrap: anywhere/);

  // To-do: empty data, 1 and 200 entries, a long German title.
  const empty = createNotificationTodo({}, timers());
  assert.match(text(empty.element), /No to-dos yet/);
  assert.match(empty.count.textContent, /^0 open of 0 to-dos$/);
  const one = createNotificationTodo({}, timers());
  one.notify(german.name);
  assert.match(one.count.textContent, /^1 open of 1 to-dos$/);
  assert.match(text(one.list), /Donaudampf/);
  const many = createNotificationTodo({}, timers());
  for (let i = 0; i < 200; i += 1) many.notify(`Task ${i + 1}`);
  assert.equal(many.list.children.length, 200);
  assert.match(many.count.textContent, /^200 open of 200 to-dos$/);
  assert.throws(() => many.notify(" "), /RJ NotificationTodo: title must be a non-empty string/);

  // Validated form with an empty and a very long value.
  const form = createValidatedForm({}, fresh());
  byId(form.element, "pat-title").value = "x".repeat(200);
  byId(form.element, "pat-title").emit("blur");
  assert.equal(byId(form.element, "pat-title").getAttribute("aria-invalid"), "true");
});

test("confirm pattern", async () => {
  FakeNode.active = null;
  const options = fresh();
  let runs = 0;
  const view = createIrreversibleAction({ action: () => { runs += 1; }, name: "Sample project" }, options);
  assert.equal(view.dialog.isOpen, false);
  view.opener.element.emit("click");
  assert.equal(view.dialog.isOpen, true);
  assert.equal(FakeNode.active, view.dialog.cancelButton.element, "Cancel is the default focus");
  assert.equal(view.dialog.panel.getAttribute("role"), "alertdialog");

  // Escape and Cancel never run the action.
  options.document.emit("keydown", { key: "Escape" });
  assert.equal(view.dialog.isOpen, false);
  view.opener.element.emit("click");
  view.dialog.cancelButton.element.emit("click");
  await tick();
  assert.equal(runs, 0);
  assert.equal(view.status.children.length, 0);

  // The explicit click on the confirm button runs it once.
  view.opener.element.emit("click");
  view.dialog.confirmButton.element.emit("click");
  await tick();
  assert.equal(runs, 1);
  assert.match(text(view.status), /Sample project was deleted\./);

  // Error case: the failure is shown with the next step.
  const failing = createIrreversibleAction({ action: async () => { throw new Error("Network down"); } }, fresh());
  failing.opener.element.emit("click");
  failing.dialog.confirmButton.element.emit("click");
  await tick();
  assert.match(text(failing.status), /could not be deleted: Network down\. Nothing was changed\. Try again later\./);
  assert.equal(failing.status.children[0].getAttribute("role"), "alert");
  assert.throws(() => createIrreversibleAction({}, fresh()), /RJ IrreversibleAction: config\.action must be a function/);
});

test("inline validation", () => {
  FakeNode.active = null;
  let saved = null;
  const view = createValidatedForm({ onSuccess: (values) => (saved = values) }, fresh());
  const control = (id) => byId(view.element, id);
  view.form.element.emit("submit");
  assert.equal(saved, null);
  assert.equal(view.form.summary.element.hasAttribute("hidden"), false);
  assert.equal(byTag(view.form.summary.element, "a").length, 2);
  assert.equal(FakeNode.active, control("pat-title"), "focus on the first field with an error");

  // Inline: filled and invalid shows the error on blur, corrected loses it, empty is not flagged.
  control("pat-title").value = "x";
  control("pat-title").emit("blur");
  assert.equal(control("pat-title").getAttribute("aria-invalid"), "true");
  control("pat-title").value = "Valid title";
  control("pat-title").emit("blur");
  assert.equal(control("pat-title").getAttribute("aria-invalid"), null);
  const other = createValidatedForm({}, fresh());
  byId(other.element, "pat-email").emit("blur");
  assert.equal(byId(other.element, "pat-email").getAttribute("aria-invalid"), null);
  byId(other.element, "pat-email").value = "not-an-email";
  byId(other.element, "pat-email").emit("blur");
  assert.equal(byId(other.element, "pat-email").getAttribute("aria-invalid"), "true");

  // Only the email is wrong: focus goes to it. Then success.
  control("pat-email").value = "bad";
  view.form.element.emit("submit");
  assert.equal(FakeNode.active, control("pat-email"));
  control("pat-email").value = "person@example.test";
  view.form.element.emit("submit");
  assert.deepEqual(saved, { title: "Valid title", email: "person@example.test" });
  assert.equal(view.form.summary.element.hasAttribute("hidden"), true);
  assert.match(text(view.status), /Project created/);
});

test("async save", async () => {
  // Progress, success with Undo.
  const saves = [];
  let release;
  let fail = null;
  const save = (value) => {
    saves.push(value);
    if (fail) return Promise.reject(fail);
    return new Promise((resolve) => (release = resolve));
  };
  const view = createAsyncSave({ save, value: "Old title" }, fresh());
  view.control.value = "New title";
  const pending = view.save();
  assert.equal(view.state, "saving");
  assert.equal(view.button.element.getAttribute("aria-busy"), "true");
  assert.match(text(view.status), /Saving …/);
  release();
  assert.equal(await pending, true);
  assert.equal(view.state, "success");
  assert.equal(view.button.element.getAttribute("aria-busy"), null);
  assert.match(text(view.status), /Saved/);
  assert.equal(view.committed, "New title");

  // Undo restores the old state and saves it again.
  button(view.status, "Undo").emit("click");
  assert.equal(view.state, "saving");
  release();
  await tick();
  assert.equal(view.state, "undone");
  assert.equal(view.control.value, "Old title");
  assert.equal(view.committed, "Old title");
  assert.deepEqual(saves, ["New title", "Old title"]);
  assert.equal(button(view.status, "Undo"), undefined, "Undo is offered once");

  // Error with Try again: the text stays, the same value is saved again.
  fail = new Error("Server unreachable");
  view.control.value = "Third title";
  assert.equal(await view.save(), false);
  assert.equal(view.state, "error");
  assert.match(text(view.status), /could not be saved: Server unreachable\. Your text is still in the field\./);
  assert.equal(view.control.value, "Third title");
  assert.equal(view.committed, "Old title", "a failed save changes nothing");
  fail = null;
  button(view.status, "Try again").emit("click");
  release();
  await tick();
  assert.equal(view.state, "success");
  assert.equal(view.committed, "Third title");
  assert.deepEqual(saves.slice(-2), ["Third title", "Third title"]);
  assert.throws(() => createAsyncSave({}, fresh()), /RJ AsyncSave: config\.save must be a function/);
});

test("search no results", () => {
  FakeNode.active = null;
  const page = buildSearchNoResults({ rows: 12, state: "empty" }, fresh());
  assert.equal(page.list.list.children.length, 0);
  assert.match(page.list.count.textContent, /^0 of 12 entries$/);
  assert.match(text(page.element), /No entries match your search/);
  button(page.element, "Clear search").emit("click");
  assert.equal(page.list.control.value, "");
  assert.equal(page.list.list.children.length, 12);
  assert.equal(FakeNode.active, page.list.control, "focus returns to the search field");
  assert.doesNotMatch(text(page.element), /No entries match/);
});

test("first-use hint", () => {
  const steps = [{ title: "One", text: "First step." }, { title: "Two", text: "Second step." }, { title: "Three", text: "Third step." }];
  assert.equal(MAX_HINT_STEPS, 2);
  // More than two steps are rejected, and so are none and a wrong type.
  assert.throws(() => createFirstUseHint({ steps }, fresh()), /RJ FirstUseHint: config\.steps must hold one or two steps, got 3/);
  assert.throws(() => createFirstUseHint({ steps: [] }, fresh()), /got 0/);
  assert.throws(() => createFirstUseHint({}, fresh()), /got none/);
  assert.throws(() => createFirstUseHint({ steps: [{ title: "", text: "x" }] }, fresh()), /every step needs a title and a text/);

  const dismissed = [];
  const two = createFirstUseHint({ steps: steps.slice(0, 2), onDismiss: (done) => dismissed.push(done) }, fresh());
  assert.match(text(two.element), /Step 1 of 2/);
  assert.equal(two.element.getAttribute("aria-label"), "Hint");
  assert.equal(two.element.getAttribute("aria-modal"), null, "the hint is not modal");
  FakeNode.active = null;
  button(two.element, "Next").emit("click");
  assert.equal(FakeNode.active, null, "the hint never moves focus");
  assert.match(text(two.element), /Step 2 of 2/);
  assert.equal(button(two.element, "Next"), undefined);
  button(two.element, "Got it").emit("click");
  assert.equal(two.dismissed, true);
  assert.deepEqual(dismissed, [true]);

  const one = createFirstUseHint({ steps: steps.slice(0, 1), onDismiss: (done) => dismissed.push(done) }, fresh());
  assert.match(text(one.element), /Step 1 of 1/);
  button(one.element, "Dismiss hint").emit("click");
  assert.equal(one.dismissed, true);
  assert.deepEqual(dismissed, [true, false]);
});

test("notification todo", () => {
  const view = createNotificationTodo({}, timers());
  const item = view.notify("Review draft");
  assert.equal(view.items.length, 1);
  assert.equal(byTag(view.toasts, "div").some((n) => n.getAttribute("role") === "status"), true, "the toast announces itself");
  assert.match(text(view.toasts), /Review draft was added to your to-do list\./);
  assert.doesNotMatch(text(view.element), /No to-dos yet/);

  // The toast passes, the entry stays until it is done.
  const dismiss = byTag(view.toasts, "button").find((b) => b.getAttribute("aria-label") === "Dismiss message");
  dismiss.emit("click");
  assert.equal(view.list.children.length, 1);
  assert.match(view.count.textContent, /^1 open of 1 to-dos$/);
  const box = byId(view.list, item.id);
  box.checked = true;
  box.emit("change");
  assert.equal(item.done, true);
  assert.match(view.count.textContent, /^0 open of 1 to-dos$/);
  box.checked = false;
  box.emit("change");
  assert.match(view.count.textContent, /^1 open of 1 to-dos$/);
});

test("owner approval", async () => {
  // The owner approves, then sends; editing the draft withdraws the approval.
  const sent = [];
  const owner = createOwnerApproval({ owner: "Owner 1", requestedBy: "Assistant", currentUser: "Owner 1", onSend: (draft) => sent.push(draft) }, fresh());
  assert.equal(owner.sendButton.element.hasAttribute("disabled"), true, "locked before the approval");
  assert.equal(await owner.send(), false, "no send without approval, even when called directly");
  assert.deepEqual(sent, []);
  owner.approve.element.emit("click");
  assert.equal(owner.approved, true);
  assert.equal(owner.sendButton.element.hasAttribute("disabled"), false);
  owner.control.value = "Changed draft";
  owner.control.emit("input");
  assert.equal(owner.approved, false);
  assert.equal(owner.sendButton.element.hasAttribute("disabled"), true);
  assert.match(text(owner.status), /Approval withdrawn/);
  assert.equal(await owner.send(), false);
  owner.approve.element.emit("click");
  assert.equal(await owner.send(), true);
  assert.deepEqual(sent, ["Changed draft"]);
  assert.match(text(owner.status), /The message was sent\./);
  assert.equal(owner.sendButton.element.hasAttribute("disabled"), true, "locked again after sending");

  // Everyone else, the requester and an unknown user: approving is locked and there is no other path.
  for (const currentUser of ["Assistant", "Someone Else", undefined]) {
    const other = [];
    const view = createOwnerApproval({ owner: "Owner 1", requestedBy: "Assistant", currentUser, onSend: (d) => other.push(d) }, fresh());
    assert.equal(view.approve.element.hasAttribute("disabled"), true, String(currentUser));
    view.approve.element.emit("click");
    assert.equal(view.approved, false);
    assert.equal(view.sendButton.element.hasAttribute("disabled"), true);
    assert.equal(await view.send(), false);
    assert.deepEqual(other, []);
    assert.match(text(view.status), /Owner 1 must approve this message/);
    assert.notEqual(typeof view.approve, "function", "there is no approve() method on the API");
    assert.ok(!Object.keys(view).includes("grant") && !Object.keys(view).includes("setApproved"));
  }

  // Self-approval by configuration is rejected.
  assert.throws(() => createOwnerApproval({ owner: "Assistant", requestedBy: "Assistant", currentUser: "Assistant" }, fresh()), /differs from the owner/);
  assert.throws(() => createOwnerApproval({ currentUser: "Owner 1" }, fresh()), /config\.owner must be a non-empty string/);

  // A failing send shows the error and keeps the approval; the page shows the requester's view with ?state=agent.
  const failing = createOwnerApproval({ owner: "Owner 1", currentUser: "Owner 1", onSend: async () => { throw new Error("Mail server down"); } }, fresh());
  failing.approve.element.emit("click");
  assert.equal(await failing.send(), false);
  assert.match(text(failing.status), /could not be sent: Mail server down/);
  assert.equal(failing.approved, true);
  const agentPage = buildOwnerApproval({ state: "agent" }, fresh());
  assert.equal(agentPage.view.approve.element.hasAttribute("disabled"), true);
  assert.equal(buildOwnerApproval({}, fresh()).view.approve.element.hasAttribute("disabled"), false);
});

test("exports", () => {
  const exported = [
    ...TEMPLATE_IDS.map((id) => [`./templates/${id}.html`, `./examples/templates/${id}.html`]),
    ...IDS.map((id) => [`./use-cases/${id}.html`, `./examples/patterns/${id}.html`]),
  ];
  assert.equal(TEMPLATE_IDS.length, 7);
  assert.equal(exported.length, 14);
  for (const [key, target] of exported) {
    assert.equal(pkg.exports[key], target, key);
    assert.ok(existsSync(new URL(`../${target}`, import.meta.url)), target);
    assert.ok(docs.includes(`\`${key}\``), `${key} is listed in docs/patterns.md`);
  }
  for (const id of [...TEMPLATE_IDS, ...IDS]) assert.ok(docs.includes(`| ${id} |`), `${id} is in the table of 14 entries`);
  assert.equal(pkg.exports["./patterns.js"], "./src/patterns.js", "the brand pattern export stays");
  // Entscheidung von EOS: the version stays 2.2.0 (frozen tests pin it; 1.7.0 would be lower); the contract version equals it.
  assert.equal(pkg.version, CONTRACT_VERSION);
  assert.equal(pkg.version, "2.2.0");
  // Generated docs and AI context do not list the 14 entries yet: this is recorded as open, not claimed.
  assert.match(docs, /Generated docs and AI context for the 14 entries .*: offen/);
  assert.ok(!read("README.md").includes("examples/patterns"), "README.md stays unchanged");
});

test("migration note", () => {
  const section = docs.slice(docs.indexOf("## Migration note"), docs.indexOf("## Open"));
  assert.ok(section.length > 0);
  assert.match(section, /minor change without a breaking change/);
  assert.match(section, /nothing is published/);
  const open = docs.slice(docs.indexOf("## Open"));
  for (const item of ["Harness", "Snapshots", "Content lengths in the browser", "Screen reader pass", "Generated docs and AI context", "Minor version bump and publish"])
    assert.match(open, new RegExp(`- ${item}.*offen`), item);
  for (const heading of ["What you can change", "What stays fixed"]) assert.ok(docs.includes(`## ${heading}`), heading);
  // The imports of the pattern module are existing building blocks only.
  for (const line of read("examples/patterns/patterns.js").split("\n").filter((l) => l.startsWith("import ")))
    assert.match(line, /from "\.\.\/(\.\.\/src|templates)\/[\w-]+\.js"/);
});
