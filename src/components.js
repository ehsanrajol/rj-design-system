// RJ. Bausteine (Vanilla): Button, IconButton, Link, Field, Choice, Switch, Badge, Status, Avatar, Divider, Spinner, Tooltip.
// Entscheidung von EOS: Der Platzhalter in der Pfadliste des Auftrags ist als Paketquellen gelesen (src/, test/, examples/, README.md,
// tokens.*, scripts/build.mjs), nicht als CI, Workflows oder package-lock.json.
// Jede Factory prüft ihre Config (TypeError "RJ <Baustein>: ...") und liefert { element, destroy(), ... }. Stil: components.css.
import { dom, failure, requireConfig, requireFunction, requireOneOf, requireText, isText } from "./dom.js";
import { createIcon } from "./icons.js";

export const BUTTON_VARIANTS = Object.freeze(["primary", "secondary", "quiet", "danger"]);
export const SIZES = Object.freeze(["sm", "md", "lg"]);
export const TONES = Object.freeze(["neutral", "success", "warning", "error", "info"]);
export const INPUT_TYPES = Object.freeze(["text", "email", "password", "search", "tel", "url", "number"]);

const spinnerNode = (d, label) =>
  d.el("span", { class: "rj-spinner", role: label ? "status" : undefined, "aria-label": label || undefined, "aria-hidden": label ? undefined : "true" });

export function createSpinner(config = {}, options = {}) {
  requireConfig("Spinner", config);
  // Entscheidung von EOS: Ohne label ist der Spinner dekorativ (aria-hidden); mit label kündigt er sich als Status an.
  if (config.label !== undefined && config.label !== false) requireText("Spinner", config, "label");
  const d = dom("Spinner", options);
  return { element: spinnerNode(d, config.label || null), destroy: d.destroy };
}

export function createButton(config, options = {}) {
  requireConfig("Button", config);
  requireText("Button", config, "label");
  const variant = requireOneOf("Button", config, "variant", BUTTON_VARIANTS, "primary");
  const size = requireOneOf("Button", config, "size", SIZES, "md");
  const type = requireOneOf("Button", config, "type", ["button", "submit", "reset"], "button");
  requireFunction("Button", config, "onClick");
  const d = dom("Button", options);
  const spinner = spinnerNode(d, null);
  spinner.setAttribute("hidden", "");
  const element = d.el("button", { type, class: `rj-btn rj-btn--${variant} rj-btn--${size}` },
    [spinner, d.text("span", { class: "rj-btn__label" }, config.label)]);
  const state = { loading: false, disabled: false };
  const api = {
    element,
    // Entscheidung von EOS: Laden sperrt per aria-disabled statt disabled, damit der Fokus auf der Schaltfläche bleibt.
    setLoading(on) {
      state.loading = on === true;
      d.flag(element, "aria-busy", state.loading, "true");
      d.flag(element, "aria-disabled", state.loading, "true");
      d.flag(spinner, "hidden", !state.loading);
    },
    setDisabled(on) {
      state.disabled = on === true;
      d.flag(element, "disabled", state.disabled);
    },
    destroy: d.destroy,
  };
  d.on(element, "click", (event) => {
    if (state.loading || state.disabled) return;
    if (config.onClick) config.onClick(event);
  });
  api.setLoading(config.loading);
  api.setDisabled(config.disabled);
  return api;
}

export function createIconButton(config, options = {}) {
  requireConfig("IconButton", config);
  requireText("IconButton", config, "label"); // Pflicht: der Screenreader-Name, ein Icon allein hat keinen.
  const variant = requireOneOf("IconButton", config, "variant", BUTTON_VARIANTS, "quiet");
  const size = requireOneOf("IconButton", config, "size", SIZES, "md");
  requireFunction("IconButton", config, "onClick");
  const d = dom("IconButton", options);
  const element = d.el("button", { type: "button", class: `rj-btn rj-btn--icon rj-btn--${variant} rj-btn--${size}`, "aria-label": config.label },
    [createIcon(config.icon, { document: d.doc })]);
  d.flag(element, "disabled", config.disabled === true);
  d.on(element, "click", (event) => {
    if (config.onClick) config.onClick(event);
  });
  return { element, destroy: d.destroy };
}

export function createLink(config, options = {}) {
  requireConfig("Link", config);
  requireText("Link", config, "label");
  requireText("Link", config, "href");
  const d = dom("Link", options);
  const external = config.external === true;
  const element = d.el("a", { class: "rj-link", href: config.href, target: external ? "_blank" : undefined, rel: external ? "noopener noreferrer" : undefined });
  element.textContent = config.label;
  if (external) element.append(d.text("span", { class: "rj-visually-hidden" }, " (öffnet in neuem Fenster)"));
  return { element, destroy: d.destroy };
}

// Gemeinsamer Aufbau von Label, Hilfetext und Fehler. Der Fehler ist immer da (hidden), damit aria-describedby stabil bleibt.
function describe(d, config, control, wrapper) {
  const helpId = `${config.id}-help`;
  const errorId = `${config.id}-error`;
  const help = isText(config.help) ? d.text("p", { class: "rj-field__help", id: helpId }, config.help) : null;
  const error = d.el("p", { class: "rj-field__error", id: errorId, hidden: true });
  const setError = (message) => {
    const on = isText(message);
    error.textContent = on ? message : "";
    d.flag(error, "hidden", !on);
    d.flag(error, "role", on, "alert");
    d.flag(control, "aria-invalid", on, "true");
    control.setAttribute("aria-describedby", [help && helpId, on && errorId].filter(Boolean).join(" "));
    if (!help && !on) control.removeAttribute("aria-describedby");
    d.flag(wrapper, "data-invalid", on, "true");
  };
  setError(config.error);
  return { help, error, setError };
}

export function createField(config, options = {}) {
  requireConfig("Field", config);
  requireText("Field", config, "id");
  requireText("Field", config, "label");
  const kind = requireOneOf("Field", config, "kind", ["input", "textarea", "select"], "input");
  const type = requireOneOf("Field", config, "type", INPUT_TYPES, "text");
  if (kind === "select" && (!Array.isArray(config.options) || config.options.length === 0 || config.options.some((o) => !o || !isText(o.value) || !isText(o.label))))
    throw failure("Field", "config.options muss bei kind select eine nicht leere Liste aus { value, label } sein");
  requireFunction("Field", config, "onInput");
  const d = dom("Field", options);
  const common = { id: config.id, name: config.name, required: config.required === true ? true : undefined, disabled: config.disabled === true ? true : undefined };
  let control;
  if (kind === "input") control = d.el("input", { ...common, type, value: config.value, placeholder: config.placeholder, class: "rj-control" });
  else if (kind === "textarea") {
    control = d.el("textarea", { ...common, rows: config.rows || 4, class: "rj-control" });
    if (config.value) control.textContent = config.value;
  } else {
    control = d.el("select", { ...common, class: "rj-control rj-control--select" },
      config.options.map((o) => d.text("option", { value: o.value, selected: o.value === config.value ? true : undefined }, o.label)));
  }
  const element = d.el("div", { class: "rj-field" });
  const label = d.text("label", { class: "rj-field__label", for: config.id }, config.label);
  const parts = describe(d, config, control, element);
  element.append(label);
  if (parts.help) element.append(parts.help);
  element.append(control, parts.error);
  if (config.onInput) d.on(control, kind === "select" ? "change" : "input", (event) => config.onInput(event));
  return { element, control, label, setError: parts.setError, destroy: d.destroy };
}

export function createChoice(config, options = {}) {
  requireConfig("Choice", config);
  requireText("Choice", config, "id");
  requireText("Choice", config, "label");
  const kind = requireOneOf("Choice", config, "kind", ["checkbox", "radio"], "checkbox");
  if (kind === "radio") requireText("Choice", config, "name"); // Radios ohne name bilden keine Gruppe.
  requireFunction("Choice", config, "onChange");
  const d = dom("Choice", options);
  const control = d.el("input", {
    type: kind, id: config.id, name: config.name, value: config.value, class: "rj-choice__input",
    checked: config.checked === true ? true : undefined, disabled: config.disabled === true ? true : undefined,
  });
  const element = d.el("div", { class: `rj-choice rj-choice--${kind}` });
  const parts = describe(d, config, control, element);
  const label = d.text("label", { class: "rj-choice__label", for: config.id }, config.label);
  element.append(control, label);
  if (parts.help) element.append(parts.help);
  element.append(parts.error);
  if (config.onChange) d.on(control, "change", (event) => config.onChange(event));
  return { element, control, label, setError: parts.setError, destroy: d.destroy };
}

export function createSwitch(config, options = {}) {
  requireConfig("Switch", config);
  requireText("Switch", config, "label");
  requireFunction("Switch", config, "onChange");
  const d = dom("Switch", options);
  const track = d.el("span", { class: "rj-switch__track", "aria-hidden": "true" });
  const element = d.el("button", { type: "button", role: "switch", class: "rj-switch", "aria-checked": "false" },
    [track, d.text("span", { class: "rj-switch__label" }, config.label)]);
  const set = (on) => element.setAttribute("aria-checked", on ? "true" : "false");
  set(config.checked === true);
  d.flag(element, "disabled", config.disabled === true);
  d.on(element, "click", (event) => {
    const next = element.getAttribute("aria-checked") !== "true";
    set(next);
    if (config.onChange) config.onChange(next, event);
  });
  return { element, setChecked: set, destroy: d.destroy };
}

export function createBadge(config, options = {}) {
  requireConfig("Badge", config);
  requireText("Badge", config, "label");
  const tone = requireOneOf("Badge", config, "tone", TONES, "neutral");
  const d = dom("Badge", options);
  return { element: d.text("span", { class: `rj-badge rj-badge--${tone}` }, config.label), destroy: d.destroy };
}

// Entscheidung von EOS: Status trägt Marker plus Text (nie nur Farbe). Info nutzt --accent-ink, es gibt kein eigenes Info-Token.
const STATUS_TONES = Object.freeze(["success", "warning", "error", "info"]);
export function createStatus(config, options = {}) {
  requireConfig("Status", config);
  requireText("Status", config, "label");
  const tone = requireOneOf("Status", config, "tone", STATUS_TONES, "info");
  const d = dom("Status", options);
  const element = d.el("span", { class: `rj-status rj-status--${tone}` },
    [d.el("span", { class: "rj-status__marker", "aria-hidden": "true" }), d.text("span", {}, config.label)]);
  return { element, destroy: d.destroy };
}

export function createAvatar(config, options = {}) {
  requireConfig("Avatar", config);
  requireText("Avatar", config, "name"); // Screenreader-Name, auch bei Bild.
  if (config.src !== undefined) requireText("Avatar", config, "src");
  const d = dom("Avatar", options);
  if (config.src) return { element: d.el("img", { class: "rj-avatar", src: config.src, alt: config.name }), destroy: d.destroy };
  const initials = config.name.trim().split(/\s+/).slice(0, 2).map((w) => Array.from(w)[0]).join("").toUpperCase();
  const element = d.el("span", { class: "rj-avatar", role: "img", "aria-label": config.name }, [d.text("span", { "aria-hidden": "true" }, initials)]);
  return { element, destroy: d.destroy };
}

export function createDivider(config = {}, options = {}) {
  requireConfig("Divider", config);
  const orientation = requireOneOf("Divider", config, "orientation", ["horizontal", "vertical"], "horizontal");
  const d = dom("Divider", options);
  const element = orientation === "vertical"
    ? d.el("div", { class: "rj-divider rj-divider--vertical", role: "separator", "aria-orientation": "vertical" })
    : d.el("hr", { class: "rj-divider" });
  return { element, destroy: d.destroy };
}

// Tooltip: Beschreibung, kein Name (aria-describedby). Sichtbar bei Fokus und Hover, bleibt beim Überfahren stehen,
// Escape schließt (WCAG 1.4.13).
export function createTooltip(config, options = {}) {
  requireConfig("Tooltip", config);
  requireText("Tooltip", config, "id");
  requireText("Tooltip", config, "text");
  const target = config.target;
  if (!target || typeof target.setAttribute !== "function") throw failure("Tooltip", "config.target muss ein Element sein");
  const d = dom("Tooltip", options);
  const tip = d.text("span", { class: "rj-tooltip__tip", role: "tooltip", id: config.id, hidden: true }, config.text);
  target.setAttribute("aria-describedby", config.id);
  const element = d.el("span", { class: "rj-tooltip" }, [target, tip]);
  const show = () => tip.removeAttribute("hidden");
  const hide = () => tip.setAttribute("hidden", "");
  d.on(target, "focus", show);
  d.on(target, "blur", hide);
  d.on(element, "mouseenter", show);
  d.on(element, "mouseleave", hide);
  d.on(element, "keydown", (event) => {
    if (event && event.key === "Escape") hide();
  });
  return { element, tip, show, hide, destroy: d.destroy };
}
