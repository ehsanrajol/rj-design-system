// Shared helpers of the RJ building blocks (internal, no export in package.json). No framework, document is injectable.
// Entscheidung von EOS: The requireConfig, requireOneOf and requireFunction messages stay German because test/composites.test.mjs (frozen) asserts them; they change together with that test in a follow-up ticket.
export const SVG_NS = "http://www.w3.org/2000/svg";

export const isText = (v) => typeof v === "string" && v !== "";

export function failure(component, msg) {
  return new TypeError(`RJ ${component}: ${msg}`);
}

export function requireConfig(component, config) {
  if (!config || typeof config !== "object") throw failure(component, "config fehlt");
  return config;
}

export function requireText(component, config, field) {
  if (!isText(config[field])) throw failure(component, `config.${field} must be a non-empty string`);
}

export function requireOneOf(component, config, field, allowed, fallback) {
  const value = config[field] === undefined ? fallback : config[field];
  if (!allowed.includes(value)) throw failure(component, `config.${field} muss einer von ${allowed.join(", ")} sein`);
  return value;
}

export function requireFunction(component, config, field) {
  if (config[field] !== undefined && typeof config[field] !== "function")
    throw failure(component, `config.${field} muss eine Funktion sein`);
}

// Returns el/text/on for a document and remembers all listeners so that destroy() removes them again.
export function dom(component, options = {}) {
  const doc = options.document || globalThis.document;
  if (!doc) throw failure(component, "no document available (pass options.document)");
  const offs = [];
  const el = (tag, attrs = {}, children = [], ns) => {
    const node = ns ? doc.createElementNS(ns, tag) : doc.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== false && v !== null) node.setAttribute(k, v === true ? "" : v);
    for (const c of children) if (c) node.append(c);
    return node;
  };
  const text = (tag, attrs, label) => {
    const node = el(tag, attrs);
    node.textContent = label;
    return node;
  };
  const on = (node, type, fn) => {
    node.addEventListener(type, fn);
    offs.push(() => node.removeEventListener(type, fn));
  };
  const destroy = () => {
    for (const off of offs.splice(0)) off();
  };
  // Toggles an attribute: on = value set, off = attribute removed.
  const flag = (node, name, on_, value = "") => (on_ ? node.setAttribute(name, value) : node.removeAttribute(name));
  return { doc, el, text, on, destroy, flag };
}
