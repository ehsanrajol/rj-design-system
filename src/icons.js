// RJ. Icon-Satz: 24er viewBox, Stroke 1.5, currentColor, eckig (kein runder Abschluss).
// Entscheidung von EOS: Das Inventar (docs/rj-design-system-inventur.md in iEhsanOS) ist hier nicht lesbar. Der Satz enthält
// nur Icons, die die Bausteine selbst brauchen. Abgleich mit den gemeinsamen App-Icons: offen.
import { SVG_NS, dom, failure, isText } from "./dom.js";

export const ICONS = Object.freeze({
  check: "M5 12.5l4.5 4.5L19 7.5",
  "chevron-down": "M6 9.5l6 6 6-6",
  close: "M6 6l12 12M18 6L6 18",
  plus: "M12 5v14M5 12h14",
  info: "M12 11v5.5M12 7.5h.01M3.5 12a8.5 8.5 0 1 0 17 0 8.5 8.5 0 0 0-17 0",
  alert: "M12 4l9 16H3zM12 10v4.5M12 17.5h.01",
});

export function createIcon(name, options = {}) {
  if (!isText(name) || !Object.hasOwn(ICONS, name)) throw failure("Icon", `unbekanntes Icon "${name}" (${Object.keys(ICONS).join(", ")})`);
  const size = options.size === undefined ? 20 : options.size;
  if (!Number.isFinite(size) || size <= 0) throw failure("Icon", "options.size muss eine positive Zahl sein");
  const { el } = dom("Icon", options);
  return el("svg", {
    class: "rj-icon", viewBox: "0 0 24 24", width: String(size), height: String(size), fill: "none", stroke: "currentColor",
    "stroke-width": "1.5", "stroke-linecap": "square", "stroke-linejoin": "miter", "aria-hidden": "true", focusable: "false",
  }, [el("path", { d: ICONS[name] }, [], SVG_NS)], SVG_NS);
}
