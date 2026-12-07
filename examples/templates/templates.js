// RJ. Page templates (EHS-2366): dashboard, list with detail, form, settings. Built only from components.js, composites.js, layout.js and validation.js.
// Entscheidung von EOS: The page logic lives in this module (not in inline scripts) so that node tests can drive it with a fake document; the pages only call mount().
// Entscheidung von EOS: The metadata entries (TEMPLATE_META) follow the item schema of scripts/build.mjs (validateItem) but stay here, not in meta/,
// because the generators know only the kinds token and composite; adding templates to the generated docs and the AI context is offen (owner decides).
// Entscheidung von EOS: The pages are found by the browser harness through browser/pages.mjs (it walks examples/**/*.html), so no spec registration is added.
// All texts are English and all data is synthetic.
import { createBadge, createButton, createChoice, createField, createSwitch } from "../../src/components.js";
import { createCard, createEmptyState, createErrorState, createForm, createInlineMessage, createSkeleton, createTable } from "../../src/composites.js";
import { createFooter, createFormPage, createListDetail, createPage, createSection, createSettingsPage } from "../../src/layout.js";
import { dom } from "../../src/dom.js";
import { rules, validate } from "../../src/validation.js";

// ---- Synthetic data -------------------------------------------------------------------------------------------------------------

const LONG_EN = "A very long synthetic entry title that keeps going to prove that wrapping works at the narrowest supported width without any horizontal scrolling";
const LONG_DE = "Ein sehr langer synthetischer Eintragstitel mit Donaudampfschifffahrtsgesellschaftskapitänsmützenverwaltung, der beweist, dass Umbrüche auch in der kleinsten Breite funktionieren";
const STATUSES = ["Open", "In review", "Done"];

// count entries; the second and third carry a long English and a long German title.
export function sampleEntries(count = 12) {
  return Array.from({ length: count }, (_, i) => ({
    id: `e${i + 1}`,
    name: i === 1 ? LONG_EN : i === 2 ? LONG_DE : `Entry ${String(i + 1).padStart(3, "0")}`,
    owner: `Owner ${(i % 5) + 1}`,
    status: STATUSES[i % STATUSES.length],
    summary: `Synthetic summary for entry ${i + 1}.`,
  }));
}

// ---- Search ---------------------------------------------------------------------------------------------------------------------

const textOf = (entry) =>
  entry && typeof entry === "object" ? [entry.name, entry.owner, entry.status, entry.summary].filter((v) => typeof v === "string").join(" ").toLowerCase() : "";

// Every entry is checked on its own: an empty or invalid entry never hides a valid later one. An empty query returns all entries.
export function matchEntries(entries, query) {
  const q = typeof query === "string" ? query.trim().toLowerCase() : "";
  const list = Array.isArray(entries) ? entries : [];
  if (q === "") return list.slice();
  return list.filter((entry) => textOf(entry).includes(q));
}

const labelOf = (entry) => (entry && typeof entry.name === "string" && entry.name.trim() !== "" ? entry.name : "Untitled entry");

// Searchable list: search field, live count, buttons per entry, empty state with a next step.
export function createEntryList(config = {}, options = {}) {
  const d = dom("EntryList", options);
  const entries = Array.isArray(config.entries) ? config.entries : [];
  let query = "";
  let selected = null;
  const field = createField({ id: "tpl-search", label: "Search entries", type: "search", onInput: (event) => api.setQuery(event.target.value) }, { document: d.doc });
  const count = d.el("p", { class: "tpl-count", role: "status" });
  const list = d.el("ul", { class: "tpl-list" });
  const slot = d.el("div", { class: "tpl-slot" });
  const element = d.el("div", { class: "tpl-entries" }, [field.element, count, list, slot]);
  const render = () => {
    const shown = matchEntries(entries, query);
    list.replaceChildren(...shown.map((entry) => {
      const button = createButton({ label: labelOf(entry), variant: "quiet", onClick: () => api.select(entry) }, { document: d.doc });
      // The harness tells elements apart by the first 80 characters of their HTML, so each entry button carries its own short id right after the class.
      button.element.setAttribute("data-id", String(entry && entry.id));
      if (entry === selected) button.element.setAttribute("aria-current", "true");
      return d.el("li", {}, [button.element]);
    }));
    count.textContent = `${shown.length} of ${entries.length} entries`;
    if (entries.length === 0) {
      const add = config.onAdd ? createButton({ label: "Add entry", onClick: config.onAdd }, { document: d.doc }).element : undefined;
      slot.replaceChildren(createEmptyState({ title: "No entries yet", text: "Add the first entry and it will show up here.", action: add }, { document: d.doc }).element);
    } else if (shown.length === 0) {
      const clear = createButton({ label: "Clear search", variant: "secondary", onClick: () => api.clear() }, { document: d.doc }).element;
      slot.replaceChildren(createEmptyState({ title: "No entries match your search", text: "Check the spelling or try a shorter term.", action: clear }, { document: d.doc }).element);
    } else slot.replaceChildren();
    return shown;
  };
  const api = {
    element, control: field.control, count, list,
    setQuery(next) {
      query = typeof next === "string" ? next : "";
      return render();
    },
    clear() {
      field.control.value = "";
      api.setQuery("");
      field.control.focus();
    },
    select(entry) {
      selected = entry;
      render();
      if (config.onSelect) config.onSelect(entry);
    },
    destroy: d.destroy,
  };
  render();
  return api;
}

// ---- Form -----------------------------------------------------------------------------------------------------------------------

const valueOf = (control) => (control.getAttribute("type") === "checkbox" ? control.checked === true : (control.value ?? ""));

// Profile form: inline validation on blur (only for filled fields, so tabbing through does not nag), error summary with focus on the first
// invalid field on submit, success message after a valid submit.
export function createProfileForm(config = {}, options = {}) {
  const d = dom("ProfileForm", options);
  const doc = { document: d.doc };
  const name = createField({ id: "tpl-name", label: "Full name", help: "As shown to your team.", onInput() {} }, doc);
  const email = createField({ id: "tpl-email", label: "Email", type: "email", onInput() {} }, doc);
  const note = createField({ id: "tpl-note", label: "Note", kind: "textarea", help: "Optional, up to 500 characters.", onInput() {} }, doc);
  const agree = createChoice({ id: "tpl-agree", label: "I agree to the terms", onChange() {} }, doc);
  const defs = [
    { name: "name", field: name, required: true, rules: [rules.length({ min: 2, max: 60 })] },
    { name: "email", field: email, required: true, rules: [rules.email()] },
    { name: "note", field: note, rules: [rules.length({ max: 500 })] },
    { name: "agree", field: agree, required: true },
  ];
  const status = d.el("div", { class: "tpl-status" });
  const form = createForm({
    id: "tpl-profile", submitLabel: "Save profile", fields: defs,
    onSubmit(values) {
      status.replaceChildren(createInlineMessage({ tone: "success", title: "Profile saved", message: "Your changes are saved." }, doc).element);
      if (config.onSuccess) config.onSuccess(values);
    },
  }, doc);
  for (const def of defs) {
    if (def.name === "agree") continue;
    d.on(def.field.control, "blur", () => {
      const value = valueOf(def.field.control);
      if (value !== "") def.field.setError(validate(value, def.rules));
    });
  }
  return { element: d.el("div", { class: "tpl-stack" }, [status, form.element]), form, status, destroy() { form.destroy(); d.destroy(); } };
}

// ---- Pages ----------------------------------------------------------------------------------------------------------------------

const footerOf = (doc) => createFooter({ version: "2.2.0", imprintHref: "#legal", privacyHref: "#privacy" }, doc).element;

// state: "ready" (default), "loading", "empty" or "error"; rows: number of table rows.
export function buildDashboard(config = {}, options = {}) {
  const d = dom("Dashboard", options);
  const doc = { document: d.doc };
  const rows = config.rows === undefined ? 6 : config.rows;
  const host = d.el("div", { class: "tpl-stack" });
  const show = (state) => {
    if (state === "loading") return host.replaceChildren(createSkeleton({ lines: 4, label: "Loading dashboard …" }, doc).element);
    if (state === "empty") return host.replaceChildren(createEmptyState({ title: "Nothing to show yet", text: "Add your first entry to fill the dashboard.", action: createButton({ label: "Add entry", variant: "secondary" }, doc).element }, doc).element);
    if (state === "error") return host.replaceChildren(createErrorState({ onRetry: () => show("ready") }, doc).element);
    const stats = ["Open items", "In review", "Done this week"].map((title, i) =>
      createCard({ title, level: 3, content: d.text("p", { class: "tpl-stat" }, String(rows === 0 ? 0 : (i + 1) * 4)) }, doc).element);
    const table = createTable({
      caption: "Entries, newest first",
      columns: [{ key: "name", label: "Name", sortable: true }, { key: "owner", label: "Owner", sortable: true }, { key: "status", label: "Status" }],
      rows: sampleEntries(rows), emptyText: "No entries yet. Add one to see it here.",
    }, doc);
    host.replaceChildren(
      createSection({ id: "tpl-overview", title: "Overview", content: d.el("div", { class: "tpl-grid" }, stats) }, doc).element,
      createSection({ id: "tpl-recent", title: "Recent entries", content: table.element }, doc).element,
    );
  };
  show(config.state);
  const page = createPage({
    title: "Dashboard", description: "Key figures and the latest entries.", width: "xl",
    actions: [createButton({ label: "Add entry" }, doc).element], content: host, footer: footerOf(doc),
  }, doc);
  return { element: page.element, host, show, destroy() { page.destroy(); d.destroy(); } };
}

export function buildListDetail(config = {}, options = {}) {
  const d = dom("ListDetailPage", options);
  const doc = { document: d.doc };
  // Entscheidung von EOS: own hint class with --text-secondary, because the layout hint uses --text-tertiary and its contrast on --surface is not verified in a browser (offen).
  const hint = () => d.text("p", { class: "tpl-hint" }, "Select an entry from the list.");
  const detail = d.el("div", { class: "tpl-stack" }, [hint()]);
  const list = createEntryList({
    entries: sampleEntries(config.rows === undefined ? 12 : config.rows),
    onAdd() {},
    onSelect(entry) {
      detail.replaceChildren(createCard({
        title: labelOf(entry), level: 2,
        content: d.el("div", { class: "tpl-stack" }, [
          createBadge({ label: entry.status || "Unknown" }, doc).element,
          d.text("p", {}, entry.summary || "No summary."),
          d.text("p", {}, `Owner: ${entry.owner || "unassigned"}`),
        ]),
      }, doc).element);
    },
  }, doc);
  const page = createListDetail({ title: "Entries", description: "Search the list and open an entry.", list: list.element, detail, listLabel: "Entry list", detailLabel: "Entry details", footer: footerOf(doc) }, doc);
  return { element: page.element, list, detail, destroy() { list.destroy(); page.destroy(); d.destroy(); } };
}

export function buildFormPage(config = {}, options = {}) {
  const d = dom("FormTemplate", options);
  const doc = { document: d.doc };
  const profile = createProfileForm(config, doc);
  const page = createFormPage({ title: "Edit profile", description: "Fields marked with * are required.", form: profile.element, footer: footerOf(doc) }, doc);
  return { element: page.element, profile, destroy() { profile.destroy(); page.destroy(); d.destroy(); } };
}

export function buildSettings(config = {}, options = {}) {
  const d = dom("SettingsTemplate", options);
  const doc = { document: d.doc };
  const apply = (theme) => d.doc.documentElement && d.doc.documentElement.setAttribute("data-theme", theme);
  const notifications = d.el("div", { class: "tpl-stack" }, [
    createSwitch({ label: "Email notifications", checked: true, onChange() {} }, doc).element,
    createSwitch({ label: "Weekly summary", onChange() {} }, doc).element,
  ]);
  const page = createSettingsPage({
    theme: config.theme === "light" ? "light" : "dark", language: "en", footer: footerOf(doc),
    onThemeChange: apply,
    // Entscheidung von EOS: The language switch only reports the change; translating the page is the app's job (documented in docs/templates.md).
    onLanguageChange() {},
    sections: [
      { id: "tpl-notifications", title: "Notifications", content: notifications },
      { id: "tpl-account", title: "Account", content: "Synthetic account section. Replace it with the settings of your app." },
    ],
  }, doc);
  return { element: page.element, destroy() { page.destroy(); d.destroy(); } };
}

// ---- Pages 5 to 7 (EHS-2367): states, sign-in, landing -------------------------------------------------------------------------

const STATE_VIEWS = ["empty", "loading", "error"];

// One page for the three states; each state is reachable alone (?state=empty|loading|error) and offers the next step.
// Entscheidung von EOS: The default view is empty; the other two are reached with the links below the state, so every state stays reachable without a script setting.
export function buildStates(config = {}, options = {}) {
  const d = dom("StatesTemplate", options);
  const doc = { document: d.doc };
  const host = d.el("div", { class: "tpl-stack" });
  const links = d.el("nav", { class: "tpl-switch", "aria-label": "Show another state" },
    STATE_VIEWS.map((view) => d.text("a", { class: "rj-link", href: `?state=${view}` }, `Show ${view} state`)));
  const show = (state) => {
    const view = STATE_VIEWS.includes(state) ? state : "empty";
    if (view === "loading") host.replaceChildren(createSkeleton({ lines: 4, label: "Loading your projects …" }, doc).element);
    else if (view === "error") host.replaceChildren(createErrorState({ title: "Projects could not be loaded", text: "The connection was interrupted. Check your network and try again.", onRetry: () => show("loading") }, doc).element);
    else host.replaceChildren(createEmptyState({ title: "No projects yet", text: "Create your first project and it will show up here.", action: createButton({ label: "Create project" }, doc).element }, doc).element);
    host.setAttribute("data-state", view);
    return view;
  };
  show(config.state);
  const page = createPage({ title: "Projects", description: "Empty, loading and error state of a page.", width: "md", content: d.el("div", { class: "tpl-stack" }, [host, links]), footer: footerOf(doc) }, doc);
  return { element: page.element, host, show, destroy() { page.destroy(); d.destroy(); } };
}

// Sign-in form. Entscheidung von EOS: no real provider and no credentials; onSignIn(values) is the app's job. The messages are English and written here
// (not the German required message of validation.js) so that each one names the field and the next step.
export function createSignInForm(config = {}, options = {}) {
  const d = dom("SignInForm", options);
  const doc = { document: d.doc };
  const email = createField({ id: "tpl-signin-email", label: "Email", type: "email", onInput() {} }, doc);
  const password = createField({ id: "tpl-signin-password", label: "Password", type: "password", onInput() {} }, doc);
  const filled = (message) => (value) => (typeof value === "string" && value.trim() !== "" ? null : message);
  const status = d.el("div", { class: "tpl-status" });
  const form = createForm({
    id: "tpl-signin", submitLabel: "Sign in", summaryTitle: "Please fix these fields to sign in:",
    fields: [
      { name: "email", field: email, rules: [filled("Enter your email address."), rules.email()] },
      { name: "password", field: password, rules: [filled("Enter your password.")] },
    ],
    onSubmit(values) {
      status.replaceChildren(createInlineMessage({ tone: "success", title: "Signed in", message: "You are signed in." }, doc).element);
      if (config.onSignIn) config.onSignIn(values);
    },
  }, doc);
  return { element: d.el("div", { class: "tpl-stack" }, [status, form.element]), form, status, destroy() { form.destroy(); d.destroy(); } };
}

export function buildSignIn(config = {}, options = {}) {
  const d = dom("SignInTemplate", options);
  const doc = { document: d.doc };
  const signIn = createSignInForm(config, doc);
  const page = createFormPage({ title: "Sign in", description: "Use the email and password of your account.", width: "xs", form: signIn.element, footer: footerOf(doc) }, doc);
  return { element: page.element, signIn, destroy() { signIn.destroy(); page.destroy(); d.destroy(); } };
}

// Public landing section for a portfolio. rows = number of project cards. Real portfolio content is offen; all texts are synthetic.
export function buildLanding(config = {}, options = {}) {
  const d = dom("LandingTemplate", options);
  const doc = { document: d.doc };
  const projects = sampleEntries(config.rows === undefined ? 3 : config.rows).map((entry) =>
    createCard({ title: entry.name, level: 3, content: d.text("p", {}, entry.summary) }, doc).element);
  const work = projects.length
    ? d.el("div", { class: "tpl-grid" }, projects)
    : createEmptyState({ title: "Projects follow soon", text: "Get in touch to hear about current work.", action: createButton({ label: "Get in touch" }, doc).element }, doc).element;
  const page = createPage({
    title: "Sample Studio", description: "A short sentence about what you do and who it is for. Replace it with your own text.", width: "lg",
    actions: [createButton({ label: "Get in touch" }, doc).element],
    content: d.el("div", { class: "tpl-stack" }, [
      createSection({ id: "tpl-work", title: "Selected work", content: work }, doc).element,
      createSection({ id: "tpl-contact", title: "Contact", content: "Write a short note about how people can reach you. Synthetic text, real content is offen." }, doc).element,
    ]),
    footer: footerOf(doc),
  }, doc);
  return { element: page.element, destroy() { page.destroy(); d.destroy(); } };
}

// ---- Mounting -------------------------------------------------------------------------------------------------------------------

// Reads ?theme=light|dark|system, ?state=loading|empty|error and ?rows=0..500 (the harness uses them for the content-length cases).
export function readParams(search = globalThis.location ? globalThis.location.search : "") {
  const params = new URLSearchParams(search);
  const rows = params.get("rows");
  const n = rows === null || rows.trim() === "" ? NaN : Number(rows);
  return { theme: params.get("theme"), state: params.get("state") || undefined, rows: Number.isInteger(n) && n >= 0 && n <= 500 ? n : undefined };
}

export function mount(build, options = {}) {
  const doc = options.document || globalThis.document;
  const params = readParams(options.search);
  if (["light", "dark", "system"].includes(params.theme)) doc.documentElement.setAttribute("data-theme", params.theme);
  const config = { state: params.state, rows: params.rows, theme: doc.documentElement.getAttribute("data-theme") };
  const page = build(config, { document: doc });
  doc.getElementById("app").append(page.element);
  return page;
}

// ---- Metadata -------------------------------------------------------------------------------------------------------------------

// Entscheidung von EOS: `since` assumes the next minor release (2.3.0); the owner sets the real version when publishing (offen).
const state = (applies, notes = "") => ({ applies, notes });
const STATE_KEYS = ["default", "hover", "focus", "active", "disabled", "loading", "error", "empty", "success"];
const states = (map) => Object.fromEntries(STATE_KEYS.map((key) => [key, map[key] || state(false)]));
const metaApi = (props, slots) => ({ props, attributes: ["query parameters theme, state and rows on the example page"], slots, events: [] });

export const TEMPLATE_META = Object.freeze([
  {
    id: "dashboard", kind: "template", since: "2.3.0",
    purpose: "Overview page with key figures in cards and a sortable table of the latest entries.",
    api: metaApi(["state (ready, loading, empty, error)", "rows (number of table rows)"], ["actions: page header buttons", "content: sections below the header"]),
    states: states({
      default: state(true, "Cards and table with data."), focus: state(true, "Visible ring on buttons, sort buttons and links."),
      loading: state(true, "Skeleton with a screen reader label."), error: state(true, "Error state with a retry button."),
      empty: state(true, "Empty state with the next step; the table shows its own empty row."),
    }),
    accessibility: { role: "main landmark with banner and contentinfo", name: "page title in the h1", keyboard: "Tab moves through actions, sort buttons and footer links in document order; Enter or Space sorts a column" },
    do: ["Use it for a first screen that answers what needs attention now.", "Keep three to four cards and one table."],
    dont: ["Do not use it for editing data, use the form template.", "Do not put more than one table on the page."],
    uxWriting: "Card titles are short noun phrases; the one primary action starts with a verb, for example Add entry.",
  },
  {
    id: "list-detail", kind: "template", since: "2.3.0",
    purpose: "Searchable list on the left and the details of the selected entry on the right; stacked below 768 px.",
    api: metaApi(["rows (number of entries)"], ["list: search field and entries", "detail: card of the selected entry"]),
    states: states({
      default: state(true, "List with a hint in the detail pane."), hover: state(true, "Entry buttons highlight."), focus: state(true, "Visible ring on the search field and entries."),
      active: state(true, "The selected entry carries aria-current."), empty: state(true, "No entries yet, or no search match with a Clear search button."),
    }),
    accessibility: { role: "two regions (list and details) inside main; the count is a status", name: "aria-label of each region", keyboard: "Tab reaches the search field, then every entry; Enter or Space selects an entry" },
    do: ["Use it when people compare entries and need the details next to the list.", "Show the number of matches."],
    dont: ["Do not use it for fewer than three entries, use a card.", "Do not hide entries behind a filter without a way to clear it."],
    uxWriting: "The empty search result says what happened and offers Clear search; entries show the name, never an id.",
  },
  {
    id: "form", kind: "template", since: "2.3.0",
    purpose: "Narrow form page with inline validation, an error summary and a success message.",
    api: metaApi(["onSuccess(values) callback"], ["form: the form element"]),
    states: states({
      default: state(true, "Empty form."), focus: state(true, "Visible ring; after a failed submit focus moves to the first invalid field."),
      error: state(true, "Field errors, linked error summary on top."), success: state(true, "Success message above the form."),
    }),
    accessibility: { role: "form inside main; the error summary is an alert", name: "page title in the h1; each field has a label", keyboard: "Tab moves through the fields; Enter submits; the links in the error summary move focus to the field" },
    do: ["Mark required fields and say what is expected in the help text.", "Validate on submit and on blur of a filled field."],
    dont: ["Do not validate empty required fields on blur.", "Do not use it for settings that apply at once, use the settings template."],
    uxWriting: "Errors say what to do next; the button names the result, for example Save profile.",
  },
  {
    id: "settings", kind: "template", since: "2.3.0",
    purpose: "Settings page with the appearance section (theme, language) and further sections for the app.",
    api: metaApi(["theme (light, dark)"], ["sections: further { id, title, content } sections"]),
    states: states({
      default: state(true, "Appearance and app sections."), focus: state(true, "Visible ring on the toggle, language select and switches."),
      disabled: state(true, "A switch can be disabled when the app forbids the change."),
    }),
    accessibility: { role: "main with one region per section", name: "section headings", keyboard: "Tab moves through the controls; Space toggles a switch or the theme button; arrow keys change the language" },
    do: ["Group related settings under one heading.", "Let each control take effect or save it clearly."],
    dont: ["Do not mix a long form into settings, use the form template.", "Do not store the language or theme in the page, the app owns them."],
    uxWriting: "Labels name the setting, not the action; switches read as a state, for example Email notifications.",
  },
]);

// Entscheidung von EOS: Templates 5 to 7 get their own list, because the frozen test of EHS-2366 asserts that TEMPLATE_META holds exactly the first four ids.
export const STATES_META = Object.freeze([
  {
    id: "states", kind: "template", since: "2.3.0",
    purpose: "Page with an empty, a loading and an error state, each with the next step.",
    api: metaApi(["state (empty, loading, error)"], ["content: the state shown on the page"]),
    states: states({
      default: state(true, "Empty state with a Create project button."), focus: state(true, "Visible ring on buttons and links."),
      loading: state(true, "Skeleton with a screen reader label; the pulse stops with reduced motion."), error: state(true, "Error state with the cause and a Try again button."),
      empty: state(true, "Title, one sentence and the next step."),
    }),
    accessibility: { role: "main landmark; the loading state is a status and the error state an alert", name: "page title in the h1", keyboard: "Tab moves through the action, the links to the other states and the footer links in document order" },
    do: ["Say what happened and what to do next in every state.", "Use the loading state only while data is on its way."],
    dont: ["Do not show an error state without a next step.", "Do not use a spinner or skeleton for content that is already there."],
    uxWriting: "Name the cause and the next step; the retry button says Try again, the empty state offers a verb button such as Create project.",
  },
  {
    id: "sign-in", kind: "template", since: "2.3.0",
    purpose: "Narrow sign-in page with email and password, an error summary and a success message; no provider is connected.",
    api: metaApi(["onSignIn(values) callback"], ["form: the sign-in form"]),
    states: states({
      default: state(true, "Empty form."), focus: state(true, "Visible ring; after a failed submit focus moves to the first field with an error."),
      error: state(true, "Field errors and the linked summary on top."), success: state(true, "Success message above the form."),
    }),
    accessibility: { role: "form inside main; the error summary is an alert", name: "page title in the h1; each field has a label", keyboard: "Tab moves through email, password and the button; Enter submits; the links in the error summary move focus to the field" },
    do: ["Name the missing field and what to enter.", "Let the app check the credentials; the page only reports the values."],
    dont: ["Do not say which of email or password was wrong after the app rejected them.", "Do not store or log the password in the page."],
    uxWriting: "Errors name the field and the next step, for example Enter your email address.; the button says Sign in.",
  },
  {
    id: "landing", kind: "template", since: "2.3.0",
    purpose: "Public landing section for a portfolio with a short introduction, selected work as cards and a contact section.",
    api: metaApi(["rows (number of project cards)"], ["actions: page header buttons", "content: sections below the header"]),
    states: states({
      default: state(true, "Introduction, project cards and contact."), focus: state(true, "Visible ring on buttons and links."),
      empty: state(true, "No projects: an empty state with a Get in touch button."),
    }),
    accessibility: { role: "main landmark with banner and contentinfo; one region per section", name: "page title in the h1; section headings", keyboard: "Tab moves through the contact action and the footer links in document order" },
    do: ["Lead with one sentence about what you do and for whom.", "Keep one primary action, Get in touch."],
    dont: ["Do not add a second primary action in the header.", "Do not publish the synthetic texts; real portfolio content is offen."],
    uxWriting: "Headings are short noun phrases; the one action starts with a verb, for example Get in touch.",
  },
]);
