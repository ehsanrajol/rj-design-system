// RJ. Composite components (since 1.4.0): required mark, field group, error summary, form, dialog, confirm dialog,
// toast, inline message, table, card, tabs, menu, skeleton, empty and error state. Style: composites.css (together with components.css).
// Same rules as components.js: the config is checked (TypeError "RJ <Component>: ..."), the return value is { element, destroy(), ... }.
// Entscheidung von EOS: Separate file instead of extending components.js, so the exports of version 1.3.0 stay unchanged.
// Entscheidung von EOS: Default texts are English; TypeError messages stay as they are (same rejection as dom.js and the frozen component tests).
import { dom, failure, requireConfig, requireFunction, requireOneOf, requireText, isText } from "./dom.js";
import { createButton, createIconButton } from "./components.js";
import { createIcon } from "./icons.js";
import { validate, rules } from "./validation.js";

export { rules };

const isNode = (v) => Boolean(v) && typeof v === "object" && typeof v.setAttribute === "function";
const focus = (node) => {
  if (node && typeof node.focus === "function") node.focus();
};
const tagOf = (n) => String(n.tag || n.tagName || "").toLowerCase();

// Text or element as content; anything else is a configuration error.
function requireContent(component, config, field) {
  const v = config[field];
  if (v !== undefined && !isText(v) && !isNode(v)) throw failure(component, `config.${field} muss ein Text oder ein Element sein`);
}
const content = (d, v) => (isText(v) ? d.text("div", {}, v) : v);

// Focusable descendants in document order (without hidden, disabled and tabindex -1); walks children, so it works without querySelectorAll.
function focusables(root) {
  const out = [];
  const walk = (node) => {
    for (const c of Array.from(node.children || [])) {
      if (!isNode(c) || c.hasAttribute("hidden")) continue;
      const tag = tagOf(c);
      const tab = c.getAttribute("tabindex");
      const native = ["button", "select", "textarea"].includes(tag) || (tag === "input" && c.getAttribute("type") !== "hidden") || (tag === "a" && c.hasAttribute("href"));
      if (((native && tab !== "-1") || (tab !== null && Number(tab) >= 0)) && !c.hasAttribute("disabled")) out.push(c);
      walk(c);
    }
  };
  walk(root);
  return out;
}

// ---- Form -----------------------------------------------------------------------------------------------------------------------

export function createRequiredMark(options = {}) {
  const d = dom("RequiredMark", options);
  const element = d.el("span", { class: "rj-required" },
    [d.text("span", { "aria-hidden": "true" }, " *"), d.text("span", { class: "rj-visually-hidden" }, " (required)")]);
  return { element, destroy: d.destroy };
}

// Field group: fieldset with legend (e.g. for radios). fields = components with an element, or elements.
export function createFieldGroup(config, options = {}) {
  requireConfig("FieldGroup", config);
  requireText("FieldGroup", config, "id");
  requireText("FieldGroup", config, "legend");
  if (!Array.isArray(config.fields)) throw failure("FieldGroup", "config.fields muss eine Liste sein");
  const d = dom("FieldGroup", options);
  const help = isText(config.help) ? d.text("p", { class: "rj-field__help", id: `${config.id}-help` }, config.help) : null;
  const legend = d.text("legend", { class: "rj-group__legend" }, config.legend);
  if (config.required === true) legend.append(createRequiredMark({ document: d.doc }).element);
  const element = d.el("fieldset", { class: "rj-group", id: config.id, "aria-describedby": help ? `${config.id}-help` : undefined },
    [legend, help, ...config.fields.map((f) => f.element || f)]);
  return { element, destroy: d.destroy };
}

export function createErrorSummary(config = {}, options = {}) {
  requireConfig("ErrorSummary", config);
  if (config.title !== undefined) requireText("ErrorSummary", config, "title");
  const d = dom("ErrorSummary", options);
  const list = d.el("ul", { class: "rj-summary__list" });
  const element = d.el("div", { class: "rj-summary", role: "alert", tabindex: "-1", hidden: true },
    [d.text("p", { class: "rj-summary__title" }, config.title || "Please check your input:"), list]);
  const api = {
    element,
    // items: { control, label?, message }. The link jumps to the field.
    show(items) {
      const links = items.map((item) => {
        const id = item.control.getAttribute("id");
        const a = d.text("a", { class: "rj-link", href: id ? `#${id}` : undefined }, item.label ? `${item.label}: ${item.message}` : item.message);
        d.on(a, "click", (event) => {
          event.preventDefault();
          focus(item.control);
        });
        return d.el("li", {}, [a]);
      });
      list.replaceChildren(...links);
      d.flag(element, "hidden", links.length === 0);
    },
    hide() {
      list.replaceChildren();
      element.setAttribute("hidden", "");
    },
    destroy: d.destroy,
  };
  return api;
}

const valueOf = (control) => (control.getAttribute("type") === "checkbox" || control.getAttribute("type") === "radio" ? control.checked === true : (control.value ?? ""));

// Form: fields (createField/createChoice) with rules. Error on the field (aria-invalid, aria-describedby via setError), summary on top,
// focus on the first invalid field. fields: [{ name, field, rules?, required?, label? }]; rules from validation.js (rules.email() …).
export function createForm(config, options = {}) {
  requireConfig("Form", config);
  if (!Array.isArray(config.fields) || config.fields.length === 0) throw failure("Form", "config.fields muss eine nicht leere Liste sein");
  for (const entry of config.fields) {
    if (!entry || !isText(entry.name)) throw failure("Form", "jedes Feld braucht name");
    if (!entry.field || !isNode(entry.field.control) || typeof entry.field.setError !== "function") throw failure("Form", `Feld ${entry.name}: field muss ein Field oder Choice sein`);
    if (entry.rules !== undefined && (!Array.isArray(entry.rules) || entry.rules.some((r) => typeof r !== "function"))) throw failure("Form", `Feld ${entry.name}: rules muss eine Liste von Funktionen sein`);
  }
  requireFunction("Form", config, "onSubmit");
  if (config.submitLabel !== undefined) requireText("Form", config, "submitLabel");
  const d = dom("Form", options);
  const summary = createErrorSummary({ title: config.summaryTitle }, { document: d.doc });
  const entries = config.fields.map((e) => {
    const required = e.required === true;
    const label = e.label || (e.field.label && e.field.label.textContent) || e.name;
    if (required) {
      e.field.control.setAttribute("aria-required", "true");
      if (e.field.label) e.field.label.append(createRequiredMark({ document: d.doc }).element);
    }
    return { name: e.name, field: e.field, label, rules: required ? [rules.required(), ...(e.rules || [])] : e.rules || [] };
  });
  const submit = config.submitLabel ? createButton({ label: config.submitLabel, type: "submit", variant: "primary" }, { document: d.doc }) : null;
  const element = d.el("form", { class: "rj-form", novalidate: true, id: config.id },
    [summary.element, ...entries.map((e) => e.field.element), submit && submit.element]);
  const values = () => Object.fromEntries(entries.map((e) => [e.name, valueOf(e.field.control)]));
  const check = () => {
    const errors = [];
    for (const e of entries) {
      const message = validate(valueOf(e.field.control), e.rules);
      e.field.setError(message);
      if (message) errors.push({ control: e.field.control, label: e.label, message });
    }
    if (errors.length) {
      summary.show(errors);
      focus(errors[0].control);
    } else summary.hide();
    return errors.length === 0;
  };
  d.on(element, "submit", (event) => {
    event.preventDefault();
    if (check() && config.onSubmit) config.onSubmit(values(), event);
  });
  return {
    element, summary, submit, validate: check, values,
    destroy() {
      summary.destroy();
      if (submit) submit.destroy();
      d.destroy();
    },
  };
}

// ---- Dialog ---------------------------------------------------------------------------------------------------------------------

// Leave motion of a surface (pattern P2). Entscheidung von EOS: The duration and the curve live in composites.css under [data-leaving], so no millisecond value is written here;
// without a running animation (reduced motion, no stylesheet, no browser) done() runs at once. Returns a function that cancels the leave.
function leave(node, done) {
  node.setAttribute("data-leaving", "");
  const running = typeof node.getAnimations === "function" ? node.getAnimations() : [];
  if (running.length === 0) {
    node.removeAttribute("data-leaving");
    done();
    return () => {};
  }
  let live = true;
  Promise.allSettled(running.map((a) => a.finished)).then(() => {
    if (!live) return;
    node.removeAttribute("data-leaving");
    done();
  });
  return () => {
    live = false;
    node.removeAttribute("data-leaving");
  };
}

// Modal dialog: focus trap; Escape, a click on the backdrop and the close button close it, and focus returns.
// Entscheidung von EOS: The background is not made inert and the page is not locked (the module does not know the page layout); aria-modal and the focus trap suffice.
export function createDialog(config, options = {}) {
  requireConfig("Dialog", config);
  requireText("Dialog", config, "id");
  requireText("Dialog", config, "title");
  requireContent("Dialog", config, "content");
  const role = requireOneOf("Dialog", config, "role", ["dialog", "alertdialog"], "dialog");
  if (config.closeLabel !== undefined) requireText("Dialog", config, "closeLabel");
  if (config.actions !== undefined && (!Array.isArray(config.actions) || config.actions.some((a) => !isNode(a)))) throw failure("Dialog", "config.actions muss eine Liste von Elementen sein");
  if (config.initialFocus !== undefined && !isNode(config.initialFocus)) throw failure("Dialog", "config.initialFocus muss ein Element sein");
  requireFunction("Dialog", config, "onClose");
  const d = dom("Dialog", options);
  const doc = d.doc;
  const closeButton = createIconButton({ label: config.closeLabel || "Close", icon: "close", onClick: () => api.close() }, { document: doc });
  const body = d.el("div", { class: "rj-dialog__body" }, [content(d, config.content)]);
  const footer = config.actions && config.actions.length ? d.el("div", { class: "rj-dialog__footer" }, config.actions) : null;
  const panel = d.el("div", {
    class: "rj-dialog", role, "aria-modal": "true", "aria-labelledby": `${config.id}-title`, "aria-describedby": config.describedBy, tabindex: "-1", id: config.id,
  }, [d.el("div", { class: "rj-dialog__header" }, [d.text("h2", { class: "rj-dialog__title", id: `${config.id}-title` }, config.title), closeButton.element]), body, footer]);
  const element = d.el("div", { class: "rj-overlay", hidden: true }, [panel]);
  let previous = null;
  let isOpen = false;
  let cancelLeave = () => {};
  const onKey = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      api.close();
    } else if (event.key === "Tab") {
      const items = focusables(panel);
      if (items.length === 0) {
        event.preventDefault();
        focus(panel);
        return;
      }
      const active = doc.activeElement;
      const at = items.indexOf(active);
      if (event.shiftKey && at <= 0) {
        event.preventDefault();
        focus(items[items.length - 1]);
      } else if (!event.shiftKey && (at === -1 || at === items.length - 1)) {
        event.preventDefault();
        focus(items[0]);
      }
    }
  };
  d.on(element, "click", (event) => {
    if (event.target === element) api.close();
  });
  const api = {
    element, panel, closeButton,
    get isOpen() { return isOpen; },
    open() {
      if (isOpen) return;
      isOpen = true;
      previous = doc.activeElement || null;
      cancelLeave();
      element.removeAttribute("hidden");
      doc.addEventListener("keydown", onKey);
      const items = focusables(panel);
      focus(config.initialFocus || items[0] || panel);
    },
    close() {
      if (!isOpen) return;
      isOpen = false;
      cancelLeave = leave(element, () => element.setAttribute("hidden", ""));
      doc.removeEventListener("keydown", onKey);
      focus(previous);
      if (config.onClose) config.onClose();
    },
    destroy() {
      cancelLeave();
      if (isOpen) {
        isOpen = false;
        doc.removeEventListener("keydown", onKey);
        focus(previous);
      }
      closeButton.destroy();
      d.destroy();
    },
  };
  if (config.open === true) api.open();
  return api;
}

// Confirm dialog (role alertdialog). With tone danger, focus starts on "Cancel". Cancel, Escape, backdrop and X call onCancel.
export function createConfirmDialog(config, options = {}) {
  requireConfig("ConfirmDialog", config);
  requireText("ConfirmDialog", config, "id");
  requireText("ConfirmDialog", config, "title");
  requireText("ConfirmDialog", config, "message");
  const tone = requireOneOf("ConfirmDialog", config, "tone", ["primary", "danger"], "primary");
  for (const f of ["confirmLabel", "cancelLabel"]) if (config[f] !== undefined) requireText("ConfirmDialog", config, f);
  requireFunction("ConfirmDialog", config, "onConfirm");
  requireFunction("ConfirmDialog", config, "onCancel");
  const d = dom("ConfirmDialog", options);
  let confirmed = false;
  const cancelButton = createButton({ label: config.cancelLabel || "Cancel", variant: "secondary", onClick: () => dialog.close() }, { document: d.doc });
  const confirmButton = createButton({
    label: config.confirmLabel || "Confirm", variant: tone,
    onClick: () => {
      confirmed = true;
      dialog.close();
      if (config.onConfirm) config.onConfirm();
    },
  }, { document: d.doc });
  const dialog = createDialog({
    id: config.id, title: config.title, role: "alertdialog", describedBy: `${config.id}-message`,
    content: d.text("p", { class: "rj-dialog__text", id: `${config.id}-message` }, config.message),
    actions: [cancelButton.element, confirmButton.element],
    initialFocus: tone === "danger" ? cancelButton.element : confirmButton.element,
    open: config.open,
    onClose: () => {
      if (!confirmed && config.onCancel) config.onCancel();
      confirmed = false;
    },
  }, { document: d.doc });
  return {
    ...dialog, confirmButton, cancelButton,
    get isOpen() { return dialog.isOpen; },
    destroy() {
      dialog.destroy();
      cancelButton.destroy();
      confirmButton.destroy();
      d.destroy();
    },
  };
}

// ---- Messages -------------------------------------------------------------------------------------------------------------------

const MESSAGE_TONES = Object.freeze(["success", "warning", "error", "info"]);
const TONE_ICON = Object.freeze({ success: "check", warning: "alert", error: "alert", info: "info" });
const TONE_ROLE = Object.freeze({ success: "status", info: "status", warning: "alert", error: "alert" });

// Shared structure: icon (decorative) plus text, never colour alone. Success and info announce as status, warning and error as alert.
function messageBox(component, d, config, className) {
  requireConfig(component, config);
  requireText(component, config, "message");
  if (config.title !== undefined) requireText(component, config, "title");
  const tone = requireOneOf(component, config, "tone", MESSAGE_TONES, "info");
  const text = d.el("div", { class: "rj-message__text" }, [config.title && d.text("p", { class: "rj-message__title" }, config.title), d.text("p", { class: "rj-message__body" }, config.message)]);
  const element = d.el("div", { class: `${className} rj-message rj-message--${tone}`, role: TONE_ROLE[tone] },
    [d.el("span", { class: "rj-message__icon" }, [createIcon(TONE_ICON[tone], { document: d.doc })]), text]);
  return { element, tone };
}

export function createInlineMessage(config, options = {}) {
  const d = dom("InlineMessage", options);
  const box = messageBox("InlineMessage", d, config, "rj-inline");
  return { element: box.element, destroy: d.destroy };
}

// Toast: dismissible. Entscheidung von EOS: success and info close after 6000 ms (duration, 0 = stays), warning and error stay until dismissed (WCAG 2.2.1);
// the timer pauses on hover and focus. options.setTimeout and options.clearTimeout can be replaced in tests.
export function createToast(config, options = {}) {
  const d = dom("Toast", options);
  const box = messageBox("Toast", d, config, "rj-toast");
  if (config.duration !== undefined && !(Number.isFinite(config.duration) && config.duration >= 0)) throw failure("Toast", "config.duration muss eine Zahl ab 0 sein");
  if (config.dismissLabel !== undefined) requireText("Toast", config, "dismissLabel");
  requireFunction("Toast", config, "onClose");
  const set = options.setTimeout || globalThis.setTimeout;
  const clear = options.clearTimeout || globalThis.clearTimeout;
  const duration = config.duration === undefined ? (box.tone === "success" || box.tone === "info" ? 6000 : 0) : config.duration;
  const { element } = box;
  const closeButton = createIconButton({ label: config.dismissLabel || "Dismiss message", icon: "close", onClick: () => api.close() }, { document: d.doc });
  element.append(closeButton.element);
  let timer = null;
  let closed = false;
  const stop = () => {
    if (timer !== null) clear(timer);
    timer = null;
  };
  const start = () => {
    stop();
    if (duration > 0 && !closed) timer = set(() => api.close(), duration);
  };
  for (const [type, fn] of [["mouseenter", stop], ["focusin", stop], ["mouseleave", start], ["focusout", start]]) d.on(element, type, fn);
  const api = {
    element,
    close() {
      if (closed) return;
      closed = true;
      stop();
      leave(element, () => element.remove());
      if (config.onClose) config.onClose();
    },
    destroy() {
      closed = true;
      stop();
      closeButton.destroy();
      d.destroy();
    },
  };
  start();
  return api;
}

// Toaster: fixed area for toasts. The area is a named region; each toast carries its own role.
export function createToaster(config = {}, options = {}) {
  requireConfig("Toaster", config);
  if (config.label !== undefined) requireText("Toaster", config, "label");
  const d = dom("Toaster", options);
  const element = d.el("div", { class: "rj-toaster", role: "region", "aria-label": config.label || "Messages" });
  const toasts = new Set();
  return {
    element,
    show(toastConfig) {
      const toast = createToast({ ...toastConfig, onClose: () => {
        toasts.delete(toast);
        toast.destroy();
        if (toastConfig && toastConfig.onClose) toastConfig.onClose();
      } }, { ...options, document: d.doc });
      toasts.add(toast);
      element.append(toast.element);
      return toast;
    },
    clear() {
      for (const toast of [...toasts]) toast.close();
    },
    destroy() {
      for (const toast of [...toasts]) {
        toast.destroy();
        toast.element.remove();
      }
      toasts.clear();
      d.destroy();
    },
  };
}

// ---- Table, card, tabs, menu ----------------------------------------------------------------------------------------------------

const collator = new Intl.Collator("de", { numeric: true, sensitivity: "base" });
const compare = (a, b) => {
  const missing = (v) => v === undefined || v === null || v === "";
  if (missing(a) || missing(b)) return missing(a) - missing(b); // Empty values sort to the end.
  return typeof a === "number" && typeof b === "number" ? a - b : collator.compare(String(a), String(b));
};

// Table: columns { key, label, sortable, format(value, row) }. Sorting runs inside the table, onSort({ key, direction }) reports it.
// Entscheidung von EOS: On mobile (below 768 px) CSS turns each row into a card; each cell carries data-label with the column name.
export function createTable(config, options = {}) {
  requireConfig("Table", config);
  requireText("Table", config, "caption");
  if (!Array.isArray(config.columns) || config.columns.length === 0 || config.columns.some((c) => !c || !isText(c.key) || !isText(c.label)))
    throw failure("Table", "config.columns muss eine nicht leere Liste aus { key, label } sein");
  if (config.rows !== undefined && !Array.isArray(config.rows)) throw failure("Table", "config.rows muss eine Liste sein");
  if (config.emptyText !== undefined) requireText("Table", config, "emptyText");
  requireFunction("Table", config, "onSort");
  const columns = config.columns;
  let sort = null;
  const setSortState = (key, direction) => {
    const column = columns.find((c) => c.key === key);
    if (!column || column.sortable !== true) throw failure("Table", `Spalte ${key} ist nicht sortierbar`);
    if (!["asc", "desc"].includes(direction)) throw failure("Table", "Sortierrichtung muss asc oder desc sein");
    sort = { key, direction };
  };
  if (config.sort) setSortState(config.sort.key, config.sort.direction);
  const d = dom("Table", options);
  let rows = config.rows || [];
  const headers = new Map();
  const head = d.el("tr", {}, columns.map((c) => {
    const th = d.el("th", { scope: "col", class: "rj-table__head" });
    if (c.sortable === true) {
      const button = d.el("button", { type: "button", class: "rj-table__sort" }, [d.text("span", {}, c.label), createIcon("chevron-down", { size: 16, document: d.doc })]);
      d.on(button, "click", () => api.sortBy(c.key, sort && sort.key === c.key && sort.direction === "asc" ? "desc" : "asc"));
      th.append(button);
    } else th.textContent = c.label;
    headers.set(c.key, th);
    return th;
  }));
  const tbody = d.el("tbody", {});
  const table = d.el("table", { class: "rj-table" }, [d.text("caption", { class: "rj-table__caption" }, config.caption), d.el("thead", {}, [head]), tbody]);
  const element = d.el("div", { class: "rj-table-wrap" }, [table]);
  const render = () => {
    for (const c of columns) if (c.sortable === true) headers.get(c.key).setAttribute("aria-sort", sort && sort.key === c.key ? (sort.direction === "asc" ? "ascending" : "descending") : "none");
    let shown = rows;
    if (sort) shown = [...rows].sort((a, b) => (sort.direction === "asc" ? 1 : -1) * compare(a[sort.key], b[sort.key]));
    if (shown.length === 0) {
      tbody.replaceChildren(d.el("tr", { class: "rj-table__empty" }, [d.text("td", { colspan: String(columns.length) }, config.emptyText || "No entries.")]));
      return;
    }
    tbody.replaceChildren(...shown.map((row) => d.el("tr", {}, columns.map((c) => {
      const value = row[c.key];
      const cell = d.text("td", { "data-label": c.label }, c.format ? String(c.format(value, row)) : value === undefined || value === null ? "" : String(value));
      return cell;
    }))));
  };
  const api = {
    element, table,
    setRows(next) {
      if (!Array.isArray(next)) throw failure("Table", "rows muss eine Liste sein");
      rows = next;
      render();
    },
    sortBy(key, direction = "asc") {
      setSortState(key, direction);
      render();
      if (config.onSort) config.onSort({ ...sort });
    },
    getSort: () => (sort ? { ...sort } : null),
    destroy: d.destroy,
  };
  render();
  return api;
}

export function createCard(config, options = {}) {
  requireConfig("Card", config);
  requireText("Card", config, "title");
  requireContent("Card", config, "content");
  requireContent("Card", config, "footer");
  const level = config.level === undefined ? 3 : config.level;
  if (![2, 3, 4, 5, 6].includes(level)) throw failure("Card", "config.level muss 2 bis 6 sein");
  const d = dom("Card", options);
  const element = d.el("article", { class: "rj-card" }, [
    d.text(`h${level}`, { class: "rj-card__title" }, config.title),
    config.content !== undefined && d.el("div", { class: "rj-card__body" }, [content(d, config.content)]),
    config.footer !== undefined && d.el("div", { class: "rj-card__footer" }, [content(d, config.footer)]),
  ]);
  return { element, destroy: d.destroy };
}

// Tabs with automatic activation: arrow left and right (wrapping), Home, End; only the active tab is reachable with the Tab key.
export function createTabs(config, options = {}) {
  requireConfig("Tabs", config);
  requireText("Tabs", config, "id");
  requireText("Tabs", config, "label");
  if (!Array.isArray(config.tabs) || config.tabs.length === 0 || config.tabs.some((t) => !t || !isText(t.key) || !isText(t.label)))
    throw failure("Tabs", "config.tabs muss eine nicht leere Liste aus { key, label, panel } sein");
  if (new Set(config.tabs.map((t) => t.key)).size !== config.tabs.length) throw failure("Tabs", "config.tabs: key muss eindeutig sein");
  config.tabs.forEach((t) => requireContent("Tabs", t, "panel"));
  requireFunction("Tabs", config, "onChange");
  const d = dom("Tabs", options);
  let active = config.active === undefined ? config.tabs[0].key : config.active;
  if (!config.tabs.some((t) => t.key === active)) throw failure("Tabs", "config.active ist kein Tab");
  const buttons = config.tabs.map((t) => d.text("button", {
    type: "button", role: "tab", class: "rj-tab", id: `${config.id}-tab-${t.key}`, "aria-controls": `${config.id}-panel-${t.key}`,
  }, t.label));
  const panels = config.tabs.map((t) => d.el("div", {
    role: "tabpanel", class: "rj-tabpanel", id: `${config.id}-panel-${t.key}`, "aria-labelledby": `${config.id}-tab-${t.key}`, tabindex: "0",
  }, [content(d, t.panel)]));
  const list = d.el("div", { role: "tablist", class: "rj-tablist", "aria-label": config.label }, buttons);
  const element = d.el("div", { class: "rj-tabs" }, [list, ...panels]);
  const paint = () => config.tabs.forEach((t, i) => {
    const on = t.key === active;
    buttons[i].setAttribute("aria-selected", on ? "true" : "false");
    buttons[i].setAttribute("tabindex", on ? "0" : "-1");
    d.flag(panels[i], "hidden", !on);
  });
  const api = {
    element,
    select(key, moveFocus = false) {
      const index = config.tabs.findIndex((t) => t.key === key);
      if (index === -1) throw failure("Tabs", `unbekannter Tab ${key}`);
      const changed = key !== active;
      active = key;
      paint();
      if (moveFocus) focus(buttons[index]);
      if (changed && config.onChange) config.onChange(key);
    },
    getActive: () => active,
    destroy: d.destroy,
  };
  buttons.forEach((b, i) => d.on(b, "click", () => api.select(config.tabs[i].key)));
  d.on(list, "keydown", (event) => {
    const n = config.tabs.length;
    const at = config.tabs.findIndex((t) => t.key === active);
    const next = { ArrowRight: (at + 1) % n, ArrowLeft: (at - 1 + n) % n, Home: 0, End: n - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    api.select(config.tabs[next].key, true);
  });
  paint();
  return api;
}

// Menu (menu button): arrow keys, Home, End, Escape (focus returns), Tab and a click outside close it. Item: { key, label, disabled, onSelect }.
export function createMenu(config, options = {}) {
  requireConfig("Menu", config);
  requireText("Menu", config, "id");
  requireText("Menu", config, "label");
  if (!Array.isArray(config.items) || config.items.length === 0 || config.items.some((i) => !i || !isText(i.key) || !isText(i.label) || (i.onSelect !== undefined && typeof i.onSelect !== "function")))
    throw failure("Menu", "config.items muss eine nicht leere Liste aus { key, label, onSelect } sein");
  const variant = requireOneOf("Menu", config, "variant", ["primary", "secondary", "quiet"], "secondary");
  const d = dom("Menu", options);
  const doc = d.doc;
  const trigger = createButton({ label: config.label, variant, onClick: () => (open ? api.close(true) : api.open()) }, { document: doc });
  const button = trigger.element;
  button.setAttribute("aria-haspopup", "menu");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", config.id);
  const buttons = config.items.map((item) => {
    const b = d.text("button", { type: "button", role: "menuitem", class: "rj-menu__item", tabindex: "-1", disabled: item.disabled === true ? true : undefined, "data-key": item.key }, item.label);
    d.on(b, "click", () => {
      api.close(true);
      if (item.onSelect) item.onSelect(item);
    });
    return b;
  });
  const list = d.el("div", { role: "menu", class: "rj-menu__list", id: config.id, "aria-label": config.label, hidden: true }, buttons);
  const element = d.el("div", { class: "rj-menu" }, [button, list]);
  let open = false;
  const enabled = () => buttons.filter((b) => !b.hasAttribute("disabled"));
  const move = (to) => focus(to);
  const outside = (event) => {
    const t = event.target;
    if (t !== element && !(typeof element.contains === "function" ? element.contains(t) : element.all().includes(t))) api.close(false);
  };
  const api = {
    element, trigger,
    get isOpen() { return open; },
    open(last = false) {
      if (!open) {
        open = true;
        list.removeAttribute("hidden");
        button.setAttribute("aria-expanded", "true");
        doc.addEventListener("click", outside);
      }
      const items = enabled();
      move(last ? items[items.length - 1] : items[0]);
    },
    close(returnFocus = true) {
      if (!open) return;
      open = false;
      list.setAttribute("hidden", "");
      button.setAttribute("aria-expanded", "false");
      doc.removeEventListener("click", outside);
      if (returnFocus) focus(button);
    },
    destroy() {
      doc.removeEventListener("click", outside);
      trigger.destroy();
      d.destroy();
    },
  };
  d.on(button, "keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      api.open(event.key === "ArrowUp");
    }
  });
  d.on(list, "keydown", (event) => {
    const items = enabled();
    const at = items.indexOf(doc.activeElement);
    const target = { ArrowDown: items[(at + 1) % items.length], ArrowUp: items[(at - 1 + items.length) % items.length], Home: items[0], End: items[items.length - 1] }[event.key];
    if (target) {
      event.preventDefault();
      move(target);
    } else if (event.key === "Escape") {
      event.preventDefault();
      api.close(true);
    } else if (event.key === "Tab") api.close(false);
  });
  return api;
}

// ---- States ---------------------------------------------------------------------------------------------------------------------

// Loading state: placeholder lines (decorative) plus text for screen readers. Entscheidung von EOS: the animation is a calm pulse and stands still with reduced motion.
export function createSkeleton(config = {}, options = {}) {
  requireConfig("Skeleton", config);
  const lines = config.lines === undefined ? 3 : config.lines;
  if (!Number.isInteger(lines) || lines < 1 || lines > 12) throw failure("Skeleton", "config.lines muss eine ganze Zahl von 1 bis 12 sein");
  if (config.label !== undefined) requireText("Skeleton", config, "label");
  const d = dom("Skeleton", options);
  const bars = Array.from({ length: lines }, () => d.el("span", { class: "rj-skeleton__line", "aria-hidden": "true" }));
  const element = d.el("div", { class: "rj-skeleton", role: "status", "aria-busy": "true" }, [...bars, d.text("span", { class: "rj-visually-hidden" }, config.label || "Loading …")]);
  return { element, destroy: d.destroy };
}

export function createEmptyState(config, options = {}) {
  requireConfig("EmptyState", config);
  requireText("EmptyState", config, "title");
  if (config.text !== undefined) requireText("EmptyState", config, "text");
  if (config.action !== undefined && !isNode(config.action)) throw failure("EmptyState", "config.action muss ein Element sein");
  const d = dom("EmptyState", options);
  const element = d.el("div", { class: "rj-state rj-state--empty" },
    [d.text("p", { class: "rj-state__title" }, config.title), config.text && d.text("p", { class: "rj-state__text" }, config.text), config.action]);
  return { element, destroy: d.destroy };
}

// Error state: announces as alert; with onRetry a "Try again" button appears.
export function createErrorState(config = {}, options = {}) {
  requireConfig("ErrorState", config);
  for (const f of ["title", "text", "retryLabel"]) if (config[f] !== undefined) requireText("ErrorState", config, f);
  requireFunction("ErrorState", config, "onRetry");
  const d = dom("ErrorState", options);
  const retry = config.onRetry ? createButton({ label: config.retryLabel || "Try again", variant: "secondary", onClick: () => config.onRetry() }, { document: d.doc }) : null;
  const element = d.el("div", { class: "rj-state rj-state--error", role: "alert" }, [
    d.text("p", { class: "rj-state__title" }, config.title || "Something went wrong"),
    d.text("p", { class: "rj-state__text" }, config.text || "The data could not be loaded. Please try again."),
    retry && retry.element,
  ]);
  return { element, retry, destroy() {
    if (retry) retry.destroy();
    d.destroy();
  } };
}

export { MESSAGE_TONES };
