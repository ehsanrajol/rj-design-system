// RJ. Use-case patterns (EHS-2368): confirm before an irreversible action, inline validation, async save, search without results, first-use hint,
// notification with to-do, owner approval. Built only from components.js, composites.js, layout.js and validation.js; all texts are English, all data is synthetic.
// Entscheidung von EOS: The logic and the metadata live in this module (12 files, below the limit of 15) and the pages reuse templates.css and mount() of the templates.
// Entscheidung von EOS: The metadata (PATTERN_META) follows the item schema of scripts/build.mjs (validateItem) but stays here, like TEMPLATE_META: the generators know only
// the kinds token and composite, so the generated docs and the AI context do not list the 14 entries yet (offen, see docs/patterns.md).
import { createButton, createChoice, createField } from "../../src/components.js";
import { createConfirmDialog, createEmptyState, createInlineMessage, createToast, createForm } from "../../src/composites.js";
import { createFooter, createPage } from "../../src/layout.js";
import { dom, failure } from "../../src/dom.js";
import { rules } from "../../src/validation.js";
import { createEntryList, mount, sampleEntries } from "../templates/templates.js";

export { mount };

const doc = (d) => ({ document: d.doc });
const footerOf = (d) => createFooter({ version: "2.2.0", imprintHref: "#legal", privacyHref: "#privacy" }, doc(d)).element;
const message = (d, tone, title, text) => createInlineMessage({ tone, title, message: text }, doc(d)).element;
const pageOf = (d, title, description, content, width = "md") => createPage({ title, description, width, content, footer: footerOf(d) }, doc(d));
const asText = (error) => (error && typeof error.message === "string" && error.message !== "" ? error.message : "Unknown error");

// ---- 1. Confirm before an irreversible action -----------------------------------------------------------------------------------

// config.action: the irreversible work (sync or async). The dialog starts with focus on Cancel; the action runs only after an explicit click on the confirm button.
// Entscheidung von EOS: "explicit input" is read as that click on the labelled confirm button; no typed confirmation text is added (smallest reversible choice).
export function createIrreversibleAction(config = {}, options = {}) {
  if (typeof config.action !== "function") throw failure("IrreversibleAction", "config.action must be a function");
  const d = dom("IrreversibleAction", options);
  const name = typeof config.name === "string" && config.name !== "" ? config.name : "Sample project";
  const status = d.el("div", { class: "tpl-status" });
  const run = async () => {
    status.replaceChildren(message(d, "info", "Deleting", `Deleting ${name} …`));
    try {
      await config.action();
      status.replaceChildren(message(d, "success", "Deleted", `${name} was deleted.`));
    } catch (error) {
      status.replaceChildren(message(d, "error", "Not deleted", `${name} could not be deleted: ${asText(error)}. Nothing was changed. Try again later.`));
    }
  };
  const dialog = createConfirmDialog({
    id: "pat-confirm", title: `Delete ${name}?`, message: "This cannot be undone. The project and its entries are removed for good.",
    tone: "danger", confirmLabel: "Delete project", cancelLabel: "Keep project",
    onConfirm: run, onCancel() {},
  }, doc(d));
  const opener = createButton({ label: "Delete project", variant: "secondary", onClick: () => dialog.open() }, doc(d));
  const element = d.el("div", { class: "tpl-stack" }, [d.text("p", {}, `${name} has 12 entries.`), opener.element, status, dialog.element]);
  return { element, dialog, opener, status, run, destroy() { dialog.destroy(); opener.destroy(); d.destroy(); } };
}

// ---- 2. Inline validation with error summary and focus on the first error ---------------------------------------------------------

const valueOf = (control) => (control.getAttribute("type") === "checkbox" ? control.checked === true : (control.value ?? ""));

export function createValidatedForm(config = {}, options = {}) {
  const d = dom("ValidatedForm", options);
  const title = createField({ id: "pat-title", label: "Project title", help: "Three to 40 characters.", onInput() {} }, doc(d));
  const email = createField({ id: "pat-email", label: "Contact email", type: "email", onInput() {} }, doc(d));
  const defs = [
    { name: "title", field: title, required: true, rules: [rules.length({ min: 3, max: 40 })] },
    { name: "email", field: email, required: true, rules: [rules.email()] },
  ];
  const status = d.el("div", { class: "tpl-status" });
  const form = createForm({
    id: "pat-form", submitLabel: "Create project", summaryTitle: "Please fix these fields to create the project:", fields: defs,
    onSubmit(values) {
      status.replaceChildren(message(d, "success", "Project created", "Your project is ready."));
      if (config.onSuccess) config.onSuccess(values);
    },
  }, doc(d));
  // Inline: a filled field is checked when it loses focus; an empty one is not flagged while tabbing through.
  for (const def of defs) {
    d.on(def.field.control, "blur", () => {
      const value = valueOf(def.field.control);
      if (value === "") return;
      const failed = [...(def.required ? [rules.required()] : []), ...def.rules].map((rule) => rule(value)).find((m) => typeof m === "string" && m !== "");
      def.field.setError(failed || "");
    });
  }
  return { element: d.el("div", { class: "tpl-stack" }, [status, form.element]), form, status, destroy() { form.destroy(); d.destroy(); } };
}

// ---- 3. Async save with progress, success and undo --------------------------------------------------------------------------------

// config.save(value) returns a promise. Success offers Undo (which saves the old value again); an error offers Try again with the same value.
export function createAsyncSave(config = {}, options = {}) {
  if (typeof config.save !== "function") throw failure("AsyncSave", "config.save must be a function");
  const d = dom("AsyncSave", options);
  let committed = typeof config.value === "string" ? config.value : "Sample project";
  let previous = null;
  const field = createField({ id: "pat-save-title", label: "Project title", value: committed, onInput() {} }, doc(d));
  const status = d.el("div", { class: "tpl-status", role: "status" });
  const button = createButton({ label: "Save changes", onClick: () => api.save() }, doc(d));
  let current = "idle";
  const show = (state, ...children) => {
    current = state;
    status.setAttribute("data-state", state);
    status.replaceChildren(...children);
  };
  const persist = async (value, kind) => {
    button.setLoading(true);
    show("saving", d.text("p", {}, kind === "undo" ? "Undoing …" : "Saving …"));
    try {
      await config.save(value);
    } catch (error) {
      button.setLoading(false);
      const retry = createButton({ label: "Try again", variant: "secondary", onClick: () => persist(value, kind) }, doc(d));
      show("error", message(d, "error", "Not saved", `The change could not be saved: ${asText(error)}. Your text is still in the field.`), retry.element);
      return false;
    }
    button.setLoading(false);
    if (kind === "undo") {
      committed = value;
      field.control.value = value;
      previous = null;
      show("undone", message(d, "info", "Change undone", "The earlier title is back."));
    } else {
      previous = committed;
      committed = value;
      const undo = createButton({ label: "Undo", variant: "secondary", onClick: () => persist(previous, "undo") }, doc(d));
      show("success", message(d, "success", "Saved", "Your change is saved."), undo.element);
    }
    return true;
  };
  const api = {
    element: d.el("div", { class: "tpl-stack" }, [field.element, button.element, status]), control: field.control, status, button,
    get state() { return current; },
    get committed() { return committed; },
    save: () => persist(field.control.value, "save"),
    destroy() { button.destroy(); field.destroy(); d.destroy(); },
  };
  return api;
}

// ---- 4. Search without results ----------------------------------------------------------------------------------------------------

// state "empty" shows the no-result view at once, so the page is reviewable without typing.
export function buildSearchNoResults(config = {}, options = {}) {
  const d = dom("SearchNoResults", options);
  const list = createEntryList({ entries: sampleEntries(config.rows === undefined ? 12 : config.rows), onAdd() {} }, doc(d));
  if (config.state === "empty") {
    list.control.value = "zzz";
    list.setQuery("zzz");
  }
  const page = pageOf(d, "Find entries", "Search the list. If nothing matches, the page says what to do next.", list.element);
  return { element: page.element, list, destroy() { list.destroy(); page.destroy(); d.destroy(); } };
}

// ---- 5. First-use hint at the place of the function (at most two steps) --------------------------------------------------------------

export const MAX_HINT_STEPS = 2;

// config.steps: one or two { title, text }. Not modal, no focus trap, focus is never moved. onDismiss(done) lets the app remember that the hint was seen.
export function createFirstUseHint(config = {}, options = {}) {
  const steps = config.steps;
  if (!Array.isArray(steps) || steps.length < 1 || steps.length > MAX_HINT_STEPS) throw failure("FirstUseHint", `config.steps must hold one or two steps, got ${Array.isArray(steps) ? steps.length : "none"}`);
  if (steps.some((s) => !s || typeof s.title !== "string" || s.title === "" || typeof s.text !== "string" || s.text === "")) throw failure("FirstUseHint", "every step needs a title and a text");
  const d = dom("FirstUseHint", options);
  let index = 0;
  const body = d.el("div", { class: "tpl-stack" });
  const element = d.el("section", { class: "tpl-hintbox", "aria-label": "Hint" }, [body]);
  const api = {
    element, body,
    get step() { return index; },
    get dismissed() { return element.hasAttribute("hidden"); },
    next() {
      if (index < steps.length - 1) index += 1;
      render();
    },
    dismiss(done = false) {
      element.setAttribute("hidden", "");
      if (config.onDismiss) config.onDismiss(done);
    },
    destroy: d.destroy,
  };
  const buttons = [];
  const render = () => {
    buttons.splice(0).forEach((b) => b.destroy());
    const last = index === steps.length - 1;
    const step = steps[index];
    const primary = createButton(last ? { label: "Got it", onClick: () => api.dismiss(true) } : { label: "Next", onClick: () => api.next() }, doc(d));
    const skip = createButton({ label: "Dismiss hint", variant: "quiet", onClick: () => api.dismiss(false) }, doc(d));
    buttons.push(primary, skip);
    body.replaceChildren(
      d.text("p", { class: "tpl-hint" }, `Step ${index + 1} of ${steps.length}`), d.text("p", { class: "rj-state__title" }, step.title), d.text("p", {}, step.text),
      d.el("div", { class: "tpl-row" }, [primary.element, skip.element]),
    );
  };
  render();
  return api;
}

export function buildFirstUseHint(config = {}, options = {}) {
  const d = dom("FirstUseHintPage", options);
  // The function the hint explains is secondary, so the page has one primary action and the buttons differ within their first 80 characters (harness keyboard spec).
  const share = createButton({ label: "Share project", variant: "secondary" }, doc(d));
  const hint = createFirstUseHint({
    steps: [
      { title: "Share this project", text: "Send a link to your team. People you invite can read the project." },
      { title: "Choose who can edit", text: "Open the settings of the link to allow editing." },
    ],
  }, doc(d));
  const page = pageOf(d, "Project", "The hint sits next to the function it explains.", d.el("div", { class: "tpl-stack" }, [share.element, hint.element]));
  return { element: page.element, hint, destroy() { hint.destroy(); share.destroy(); page.destroy(); d.destroy(); } };
}

// ---- 6. Notification and to-do entry ----------------------------------------------------------------------------------------------

// notify(title) adds a to-do entry (it stays until done) and shows a toast (it passes). options.setTimeout and options.clearTimeout can be replaced in tests.
export function createNotificationTodo(config = {}, options = {}) {
  const d = dom("NotificationTodo", options);
  const toasts = d.el("div", { class: "tpl-stack" });
  const list = d.el("ul", { class: "tpl-list" });
  const count = d.el("p", { class: "tpl-count", role: "status" });
  const slot = d.el("div", { class: "tpl-slot" });
  const items = [];
  const parts = [];
  const render = () => {
    const open = items.filter((i) => !i.done).length;
    count.textContent = `${open} open of ${items.length} to-dos`;
    if (items.length === 0) slot.replaceChildren(createEmptyState({ title: "No to-dos yet", text: "New tasks show up here and stay until you finish them." }, doc(d)).element);
    else slot.replaceChildren();
  };
  const api = {
    element: d.el("div", { class: "tpl-stack" }, [count, list, slot, toasts]), items, list, toasts, count,
    notify(title) {
      if (typeof title !== "string" || title.trim() === "") throw failure("NotificationTodo", "title must be a non-empty string");
      const item = { id: `pat-todo-${items.length + 1}`, title, done: false };
      items.push(item);
      const choice = createChoice({ id: item.id, label: title, onChange: (event) => { item.done = event.target.checked === true; render(); } }, doc(d));
      parts.push(choice);
      list.append(d.el("li", {}, [choice.element]));
      const toast = createToast({ tone: "info", title: "New to-do", message: `${title} was added to your to-do list.` }, { ...options, document: d.doc });
      parts.push(toast);
      toasts.append(toast.element);
      render();
      return item;
    },
    destroy() { parts.forEach((p) => p.destroy()); d.destroy(); },
  };
  render();
  return api;
}

export function buildNotificationTodo(config = {}, options = {}) {
  const d = dom("NotificationTodoPage", options);
  const view = createNotificationTodo({}, doc(d));
  let n = 0;
  const add = createButton({ label: "Add sample task", variant: "secondary", onClick: () => view.notify(`Review draft ${(n += 1)}`) }, doc(d));
  const page = pageOf(d, "To-dos", "A notification passes; the to-do entry stays.", d.el("div", { class: "tpl-stack" }, [add.element, view.element]));
  return { element: page.element, view, destroy() { view.destroy(); add.destroy(); page.destroy(); d.destroy(); } };
}

// ---- 7. Owner approval before sending or publishing ------------------------------------------------------------------------------

// The owner approves, never the requester or an agent. There is no approve() on the API: the only path is the approve button, and it works
// only when config.currentUser is the owner. Editing the draft withdraws the approval. config.onSend(draft) is the app's job; nothing is sent here.
export function createOwnerApproval(config = {}, options = {}) {
  const owner = config.owner;
  const requester = config.requestedBy === undefined ? "Assistant" : config.requestedBy;
  if (typeof owner !== "string" || owner === "") throw failure("OwnerApproval", "config.owner must be a non-empty string");
  if (typeof requester !== "string" || requester === owner) throw failure("OwnerApproval", "config.requestedBy must be a string that differs from the owner");
  const d = dom("OwnerApproval", options);
  const isOwner = config.currentUser === owner;
  let approved = false;
  const draft = createField({ id: "pat-draft", label: "Draft message", kind: "textarea", value: config.draft || "Synthetic draft text.", onInput: () => withdraw() }, doc(d));
  const approve = createButton({ label: "Approve as owner", variant: "secondary", disabled: !isOwner, onClick: () => grant() }, doc(d));
  const send = createButton({ label: "Send message", disabled: true, onClick: () => api.send() }, doc(d));
  const status = d.el("div", { class: "tpl-status", role: "status" });
  const show = (...nodes) => status.replaceChildren(...nodes);
  const waiting = () => show(message(d, "warning", "Waiting for approval", `${owner} must approve this message before it can be sent. ${requester} cannot approve it.`));
  const withdraw = () => {
    if (!approved) return;
    approved = false;
    send.setDisabled(true);
    show(message(d, "warning", "Approval withdrawn", `The draft changed. ${owner} must approve it again.`));
  };
  const grant = () => {
    if (config.currentUser !== owner) return waiting();
    approved = true;
    send.setDisabled(false);
    show(message(d, "success", "Approved", `${owner} approved this draft.`));
  };
  const api = {
    element: d.el("div", { class: "tpl-stack" }, [draft.element, d.el("div", { class: "tpl-row" }, [approve.element, send.element]), status]),
    control: draft.control, approve, sendButton: send, status,
    get approved() { return approved; },
    // Guarded again here, not only by the disabled button.
    async send() {
      if (!approved) return false;
      try {
        if (config.onSend) await config.onSend(draft.control.value);
      } catch (error) {
        show(message(d, "error", "Not sent", `The message could not be sent: ${asText(error)}. It stays approved. Try again.`));
        return false;
      }
      approved = false;
      send.setDisabled(true);
      show(message(d, "success", "Sent", "The message was sent."));
      return true;
    },
    destroy() { approve.destroy(); send.destroy(); draft.destroy(); d.destroy(); },
  };
  if (!isOwner) waiting();
  return api;
}

export function buildOwnerApproval(config = {}, options = {}) {
  const d = dom("OwnerApprovalPage", options);
  // Entscheidung von EOS: The page shows the owner's view by default; ?state=agent shows the view of the requester, where approving is locked. No message is sent.
  const view = createOwnerApproval({ owner: "Owner 1", requestedBy: "Assistant", currentUser: config.state === "agent" ? "Assistant" : "Owner 1", onSend() {} }, doc(d));
  const page = pageOf(d, "Approve message", "The owner approves before anything is sent. Demo only: nothing is sent.", view.element);
  return { element: page.element, view, destroy() { view.destroy(); page.destroy(); d.destroy(); } };
}

export function buildIrreversibleAction(config = {}, options = {}) {
  const d = dom("IrreversibleActionPage", options);
  const view = createIrreversibleAction({ action: async () => {}, name: "Sample project" }, doc(d));
  const page = pageOf(d, "Project settings", "Deleting cannot be undone, so the page asks first.", view.element);
  return { element: page.element, view, destroy() { view.destroy(); page.destroy(); d.destroy(); } };
}

export function buildValidatedForm(config = {}, options = {}) {
  const d = dom("ValidatedFormPage", options);
  const view = createValidatedForm({}, doc(d));
  const page = pageOf(d, "New project", "Fields marked with * are required.", view.element, "sm");
  return { element: page.element, view, destroy() { view.destroy(); page.destroy(); d.destroy(); } };
}

export function buildAsyncSave(config = {}, options = {}) {
  const d = dom("AsyncSavePage", options);
  const wait = (ms) => new Promise((resolve) => (options.setTimeout || globalThis.setTimeout)(resolve, ms));
  const view = createAsyncSave({ save: () => wait(600) }, doc(d));
  const page = pageOf(d, "Rename project", "Saving shows progress, success and Undo.", view.element, "sm");
  return { element: page.element, view, destroy() { view.destroy(); page.destroy(); d.destroy(); } };
}

// ---- Metadata -------------------------------------------------------------------------------------------------------------------

// Entscheidung von EOS: `since` assumes the next minor release (2.3.0), as for the templates; package.json keeps 2.2.0 because frozen tests pin it (offen, see docs/patterns.md).
const state = (applies, notes = "") => ({ applies, notes });
const STATE_KEYS = ["default", "hover", "focus", "active", "disabled", "loading", "error", "empty", "success"];
const states = (map) => Object.fromEntries(STATE_KEYS.map((key) => [key, map[key] || state(false)]));
const metaApi = (props, events) => ({ props, attributes: ["query parameters theme and state on the example page"], slots: [], events });

export const PATTERN_META = Object.freeze([
  {
    id: "confirm-irreversible", kind: "pattern", since: "2.3.0",
    purpose: "Ask before an action that cannot be undone; focus starts on Cancel and the action runs only after a click on the confirm button.",
    adapt: "Change name, the dialog texts and the button labels; pass your own action. Keep tone danger and focus on Cancel.",
    api: metaApi(["action (function, may be async)", "name (text)"], ["the action runs only after the confirm click"]),
    states: states({
      default: state(true, "Button and closed dialog."), focus: state(true, "Cancel has focus when the dialog opens."), loading: state(true, "Message while the action runs."),
      error: state(true, "The action failed: message with the cause and the next step; nothing is changed."), success: state(true, "Message that the item was deleted."),
    }),
    accessibility: { role: "alertdialog with a title and a description", name: "title of the dialog", keyboard: "Tab cycles inside the dialog; Escape or Cancel closes it without the action; Enter on Delete project confirms" },
    do: ["Name the object and say that it cannot be undone.", "Label the confirm button with the verb, for example Delete project."],
    dont: ["Do not use it for actions that can be undone, offer Undo instead.", "Do not preselect the confirm button."],
    uxWriting: "The title names the action and the object; the buttons say Keep project and Delete project, never Yes and No.",
  },
  {
    id: "inline-validation", kind: "pattern", since: "2.3.0",
    purpose: "Check filled fields when they lose focus, list all errors in a summary on submit and move focus to the first error.",
    adapt: "Change the fields, the rules from validation.js and the texts; keep the summary on top and the focus on the first invalid field.",
    api: metaApi(["onSuccess(values) callback"], ["onSuccess"]),
    states: states({
      default: state(true, "Empty form."), focus: state(true, "Visible ring; after a failed submit focus moves to the first invalid field."),
      error: state(true, "Field errors and the linked summary."), success: state(true, "Message above the form."),
    }),
    accessibility: { role: "form inside main; the summary is an alert", name: "page title in the h1; each field has a label", keyboard: "Tab moves through the fields; Enter submits; the links in the summary move focus to the field" },
    do: ["Say what to enter and show the error next to the field.", "Check only filled fields on blur."],
    dont: ["Do not flag an empty required field while the person tabs through.", "Do not show an error without a next step."],
    uxWriting: "Errors say what to enter, for example Enter a valid email address.; the summary title names the goal.",
  },
  {
    id: "async-save", kind: "pattern", since: "2.3.0",
    purpose: "Save in the background with visible progress, a success message with Undo and an error message with Try again.",
    adapt: "Pass your own save function that returns a promise; change the field and the texts. Undo saves the earlier value again.",
    api: metaApi(["save(value) returning a promise", "value (start text)"], ["save, undo"]),
    states: states({
      default: state(true, "Field and Save changes."), focus: state(true, "Visible ring on the field and buttons."), loading: state(true, "The button is busy and a status says Saving …."),
      error: state(true, "Message with the cause; the text stays; Try again repeats the save."), success: state(true, "Saved message with Undo; Undo restores the earlier value."),
    }),
    accessibility: { role: "status region for progress and result", name: "label of the field", keyboard: "Tab moves to the field, Save changes, then Undo or Try again; Enter or Space presses a button" },
    do: ["Keep the person's text after an error.", "Offer Undo after a successful change."],
    dont: ["Do not clear the field when saving fails.", "Do not announce success before the save finished."],
    uxWriting: "Progress says Saving …; success says Saved; the error names the cause and offers Try again.",
  },
  {
    id: "search-no-results", kind: "pattern", since: "2.3.0",
    purpose: "When a search finds nothing, say so, show the count and offer the next step: Clear search.",
    adapt: "Change the entries, the search fields and the texts; keep the count and a way back to the full list.",
    api: metaApi(["rows (number of entries)", "state (empty shows the no-result view)"], ["select"]),
    states: states({
      default: state(true, "Search field and list."), hover: state(true, "Entry buttons highlight."), focus: state(true, "Visible ring; Clear search returns focus to the field."),
      empty: state(true, "No match: title, hint and Clear search."),
    }),
    accessibility: { role: "list with a status for the count", name: "label of the search field", keyboard: "Tab moves from the field to the entries; Enter or Space on Clear search resets the list and returns focus to the field" },
    do: ["Say what happened and what to try next.", "Show how many entries match."],
    dont: ["Do not show a blank list.", "Do not hide the way back to all entries."],
    uxWriting: "The title says No entries match your search; the hint suggests a shorter term; the button says Clear search.",
  },
  {
    id: "first-use-hint", kind: "pattern", since: "2.3.0",
    purpose: "Explain a function once, next to it, in at most two steps; the hint can be dismissed and never blocks the page.",
    adapt: "Change the steps (one or two) and the texts; let onDismiss store that the hint was seen. More than two steps are rejected.",
    api: metaApi(["steps (one or two { title, text })", "onDismiss(done) callback"], ["onDismiss"]),
    states: states({
      default: state(true, "Step 1 of the hint next to its function."), focus: state(true, "Visible ring on Next, Got it and Dismiss hint; focus is never moved by the hint."),
    }),
    accessibility: { role: "section named Hint, not modal", name: "aria-label Hint", keyboard: "Tab reaches Next or Got it and Dismiss hint in document order; there is no focus trap" },
    do: ["Place the hint at the function it explains.", "Use at most two steps."],
    dont: ["Do not open the hint as a modal.", "Do not show it again after it was dismissed."],
    uxWriting: "The step title names the function; the text says what it does in one sentence; the buttons say Next, Got it and Dismiss hint.",
  },
  {
    id: "notification-todo", kind: "pattern", since: "2.3.0",
    purpose: "A notification passes and a to-do entry stays: each new task shows a toast and adds an entry that remains until it is done.",
    adapt: "Change the task texts and the toast texts; keep the entry in the list after the toast closes.",
    api: metaApi(["title of each task passed to notify"], ["notify(title) adds the to-do and the toast"]),
    states: states({
      default: state(true, "Count and list."), focus: state(true, "Visible ring on the checkboxes and buttons."), empty: state(true, "No to-dos yet: the empty state names what shows up here."),
      success: state(true, "A finished to-do is checked and no longer counted as open."),
    }),
    accessibility: { role: "list of checkboxes; the count and the toast are status messages", name: "label of each checkbox", keyboard: "Tab moves through the buttons, checkboxes and the toast close button; Space toggles a checkbox" },
    do: ["Keep the to-do until the person finishes it.", "Say in the toast what was added."],
    dont: ["Do not rely on the toast alone for work that must be done.", "Do not auto-close warnings or errors."],
    uxWriting: "The toast says what was added to your to-do list; the count reads 2 open of 3 to-dos.",
  },
  {
    id: "owner-approval", kind: "pattern", since: "2.3.0",
    purpose: "Sending or publishing needs the approval of the owner first; the requester or an agent can never approve its own request.",
    adapt: "Change the owner, the draft and the texts; pass onSend as the app's own send function. Editing the draft withdraws the approval.",
    api: metaApi(["owner (text)", "requestedBy (text, differs from the owner)", "currentUser (text)", "draft (text)", "onSend(draft) callback"], ["onSend, only after approval"]),
    states: states({
      default: state(true, "Waiting for approval; Send message is disabled."), focus: state(true, "Visible ring on the field and buttons."),
      disabled: state(true, "Send message is disabled until the owner approved; Approve as owner is disabled for anyone else."), error: state(true, "The app's send failed: message; the approval stays."),
      success: state(true, "Approved, then sent."),
    }),
    accessibility: { role: "status region for the approval", name: "label of the draft field", keyboard: "Tab moves to the field, Approve as owner and Send message; a disabled button is skipped" },
    do: ["Show who must approve and why sending is locked.", "Withdraw the approval when the draft changes."],
    dont: ["Do not let the requester approve.", "Do not send from a disabled state through another path."],
    uxWriting: "The lock says who must approve; buttons say Approve as owner and Send message.",
  },
]);
