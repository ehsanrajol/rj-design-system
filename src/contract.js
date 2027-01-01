// RJ. Assurance-Vertrag (ab der nächsten Minor-Version): maschinenlesbare, englische Regeln mit stabilen IDs, Schweregrad, Geltungsbereich und Version.
// Entscheidung von EOS: Der Platzhalter in der Pfadliste des Auftrags ist als Paketquellen gelesen (src/, test/), nicht als CI oder Lockfile.
// Entscheidung von EOS: Die Regeln sind statisch eingecheckt; test/contract.test.mjs gleicht Version, Token- und Komponentenbezüge mit dem Paket ab.
// Entscheidung von EOS: Rein additiv (neuer Export), daher keine Migration bestehender Apps nötig; IDs werden nie wiederverwendet oder umnummeriert.

export const CONTRACT_SCHEMA = 1;
// Muss der package.json-Version entsprechen; der Test schlägt bei Abweichung fehl.
// Gleich der Paketversion (2.5.0: Raster, Bildschirmstufen und Hierarchie); der Test setzt beide gleich.
export const CONTRACT_VERSION = "2.5.0";

export const AREAS = Object.freeze(["tokens", "component-api", "pattern", "state", "accessibility", "ux-writing"]);
export const SEVERITIES = Object.freeze(["error", "warning"]);
export const TARGETS = Object.freeze(["web", "react", "app-shell"]);

const ALL = Object.freeze([...TARGETS]);
const WEB = Object.freeze(["web", "react"]);

// ref: Verweis in das Paket (tokens.json-Pfad, Export oder Quelldatei), damit der Test jede Regel am Paket prüft.
const rule = (id, area, severity, appliesTo, statement, ref) =>
  Object.freeze({ id, area, severity, appliesTo, statement, ref: Object.freeze(ref) });

export const rules = Object.freeze([
  rule("RJ-TOK-001", "tokens", "error", ALL,
    "Use design tokens (CSS custom properties from tokens.css) for color, spacing, type size and motion (duration, curve, distance and delay); never hard-code their values.",
    { tokens: "foundation.space" }),
  rule("RJ-TOK-002", "tokens", "error", ALL,
    "Use the brand accent color from the accent tokens only; do not introduce additional brand colors.",
    { tokens: "color.dark.accent" }),
  rule("RJ-TOK-003", "tokens", "error", ALL,
    "Use the Jost font family with weights 400 for text and 500 for headlines only.",
    { tokens: "font.weight" }),
  rule("RJ-TOK-004", "tokens", "error", ALL,
    "Do not use rounded corners; the radius token is 0.",
    { tokens: "radius" }),
  rule("RJ-TOK-005", "tokens", "warning", ALL,
    "Every color token must exist in both the dark and the light theme.",
    { tokens: "color.light" }),
  rule("RJ-API-001", "component-api", "error", WEB,
    "Button and IconButton variants must be one of BUTTON_VARIANTS; an unknown value throws a TypeError.",
    { export: "components.js", name: "BUTTON_VARIANTS" }),
  rule("RJ-API-002", "component-api", "error", WEB,
    "Component sizes must be one of SIZES (sm, md, lg).",
    { export: "components.js", name: "SIZES" }),
  rule("RJ-API-003", "component-api", "warning", WEB,
    "Badges, status and messages use a tone from TONES instead of custom colors.",
    { export: "components.js", name: "TONES" }),
  rule("RJ-API-004", "component-api", "error", WEB,
    "Use the factory functions (create*) and call destroy() when the component is removed.",
    { export: "components.js", name: "createButton" }),
  rule("RJ-PAT-001", "pattern", "error", ["app-shell"],
    "App navigation follows the RJ shell standard: at most MAX_TABS tabs in the bottom bar.",
    { export: "app-shell.js", name: "MAX_TABS" }),
  rule("RJ-PAT-002", "pattern", "warning", WEB,
    "Build forms with createForm and createFieldGroup so labels, errors and the error summary behave consistently.",
    { export: "composites.js", name: "createForm" }),
  rule("RJ-PAT-003", "pattern", "warning", WEB,
    "Destructive actions require a confirmation dialog (createConfirmDialog).",
    { export: "composites.js", name: "createConfirmDialog" }),
  rule("RJ-PAT-004", "pattern", "warning", ALL,
    "Width media queries switch at 768, 1024 and 1440 only; a page works from 320 on without scrolling sideways.",
    { tokens: "foundation.breakpoint" }),
  rule("RJ-PAT-005", "pattern", "warning", ALL,
    "Lay pages out on 4 columns on phones, 8 on tablets and 12 on desktops with the grid-gap tokens; text is left-aligned.",
    { tokens: "foundation.grid-columns" }),
  rule("RJ-PAT-006", "pattern", "warning", WEB,
    "A view has one main title (h1) and at most one primary button; every other action is quieter.",
    { export: "components.js", name: "BUTTON_VARIANTS" }),
  rule("RJ-STA-001", "state", "error", WEB,
    "Provide loading, empty and error states for every data view (createSkeleton, createEmptyState, createErrorState).",
    { export: "composites.js", name: "createEmptyState" }),
  rule("RJ-STA-002", "state", "warning", WEB,
    "While an action runs, set the button to loading instead of removing it; the focus must stay on the button.",
    { export: "components.js", name: "createButton" }),
  rule("RJ-A11Y-001", "accessibility", "error", ALL,
    "Interactive targets are at least target-min (44px) in height and width.",
    { tokens: "foundation.target-min" }),
  rule("RJ-A11Y-002", "accessibility", "error", ALL,
    "Every focusable element shows the focus ring from the focus tokens.",
    { tokens: "foundation.focus" }),
  rule("RJ-A11Y-003", "accessibility", "error", WEB,
    "Icon-only controls need an accessible name (IconButton requires label).",
    { export: "components.js", name: "createIconButton" }),
  rule("RJ-A11Y-004", "accessibility", "error", ALL,
    "Text and accent ink reach a contrast of at least 4.5:1 on the background in both themes.",
    { tokens: "color.dark.text" }),
  rule("RJ-UXW-001", "ux-writing", "warning", ALL,
    "Shared texts come from the i18n messages in de and en; unknown keys must not ship (they render as a visible placeholder).",
    { export: "i18n.js", name: "messages" }),
  rule("RJ-UXW-002", "ux-writing", "warning", ALL,
    "Error messages say what happened and what to do next; button labels name the action (for example Save, not OK).",
    { export: "i18n.js", name: "t" }),
]);

// EHS-2364: item ids derived from the metadata (meta/*.json, loaded by scripts/build.mjs); pure, no file or network access.
// Entscheidung von EOS: the contract rules stay a static list (stable IDs); only their refs are checked against the metadata.
export const exportToItemId = (name) => name.replace(/^create/, "").replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
export const itemIds = (items) => items.map((i) => i.id);

// Entscheidung von EOS: the base components of components.js have metadata since EHS-2361 (meta/components/), so the list is empty.
// The tests fail for any create* export without an item, and for a listed name that gains one.
export const UNDOCUMENTED_EXPORTS = Object.freeze([]);

export const contract = Object.freeze({ schema: CONTRACT_SCHEMA, version: CONTRACT_VERSION, rules });

export const getRule = (id) => rules.find((r) => r.id === id);

// Filter nach Bereich, Schweregrad und Ziel; unbekannte Filterwerte liefern eine leere Liste und werfen nie.
export function getRules({ area, severity, target } = {}) {
  return rules.filter((r) =>
    (area === undefined || r.area === area) &&
    (severity === undefined || r.severity === severity) &&
    (target === undefined || r.appliesTo.includes(target)));
}
