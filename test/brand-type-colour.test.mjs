// Brand standard areas 4 to 6 (EHS-2376): type role tokens, contrast evidence, docs 04 to 06, example page.
// Entscheidung von EOS: Der Versions-Bump auf 1.7.0 entfällt, weil vier bestehende Tests 1.6.1 festschreiben; er folgt mit der Veröffentlichung.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { css } from "../scripts/build.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const tokens = JSON.parse(read("tokens.json"));

// Entscheidung von EOS: Werte von display-xl bis lead sind vorgeschlagene Standardwerte (Maximum = Social-Stufen 104 bis 52 px, Minimum, vw-Faktor, lead 20 px und Zeilenhöhen 1.1/1.2/1.5 gewählt); Ehsan bestätigt.
const ROLES = ["display-xl", "display-l", "heading-xl", "heading-l", "heading-m", "lead", "body", "small", "label"];
const GROUPS = ["type-size", "type-leading", "type-weight", "type-tracking"];

// Every problem of the role groups; an empty list means every role is complete.
function roleProblems(foundation) {
  return GROUPS.flatMap((group) =>
    ROLES.filter((role) => !(foundation[group] && role in foundation[group])).map((role) => `${group}: role "${role}" is missing`));
}

const COLOR = {
  dark: {
    bg: "#0a0d16", surface: "#111522", "surface-2": "#181d2d", "surface-3": "#212739", text: "#f5f7ff",
    "text-secondary": "rgba(245, 247, 255, 0.74)", "text-tertiary": "rgba(245, 247, 255, 0.56)",
    border: "rgba(255, 255, 255, 0.1)", "border-strong": "rgba(255, 255, 255, 0.18)", overlay: "rgba(2, 4, 10, 0.76)",
    accent: "#192bc2", "accent-ink": "#8c99ff", "accent-soft": "rgba(25, 43, 194, 0.3)", "accent-contrast": "#ffffff",
    success: "#4fd1a5", danger: "#f2706f", warning: "#f0b453",
    "chart-1": "#384ae5", "chart-2": "#c4851c", "chart-3": "#1f9e78", "chart-4": "#a46ee8", "chart-5": "#e0595b", "chart-6": "#2899c8",
    "chart-grid": "rgba(255, 255, 255, 0.06)", "topic-shadow": "0 12px 36px rgba(0, 0, 0, 0.45)",
    "dialog-shadow": "0 35px 120px rgba(0, 0, 0, 0.33)", "glass-bg": "rgba(10, 13, 22, 0.92)",
  },
  light: {
    bg: "#f7f7f5", surface: "#ffffff", "surface-2": "#efefed", "surface-3": "#e4e5e2", text: "#17191c",
    "text-secondary": "rgba(23, 25, 28, 0.78)", "text-tertiary": "#646970",
    border: "#dedfdd", "border-strong": "#c9cbc8", overlay: "rgba(12, 14, 17, 0.76)",
    accent: "#192bc2", "accent-ink": "#192bc2", "accent-soft": "#eef0fc", "accent-contrast": "#ffffff",
    success: "#137a3d", danger: "#b42318", warning: "#a35a00",
    "chart-1": "#192bc2", "chart-2": "#c7861a", "chart-3": "#0f9b73", "chart-4": "#9152dc", "chart-5": "#d9534f", "chart-6": "#1a8cc4",
    "chart-grid": "rgba(23, 25, 28, 0.07)", "topic-shadow": "0 8px 28px rgba(23, 25, 28, 0.14)",
    "dialog-shadow": "0 35px 120px rgba(0, 0, 0, 0.33)", "glass-bg": "rgba(247, 247, 245, 0.92)",
  },
};

// Contrast (WCAG 2.x). A colour with alpha is mixed over its ground first and rounded per channel like a browser does.
const MIN = { text: 4.5, large: 3, control: 3 };
const LABEL = { text: "Text 4.5:1", large: "Large text 3:1", control: "Control 3:1" };
// The pairs of the palette page (docs/brand/06): [foreground, ground, kind].
const PAIRS = [
  ["text", "bg", "text"], ["text", "surface", "text"], ["text-tertiary", "surface", "text"], ["text-secondary", "bg", "text"], ["text-tertiary", "bg", "text"],
  ["accent-ink", "bg", "text"], ["accent-contrast", "accent", "text"],
  ["success", "bg", "text"], ["danger", "bg", "text"], ["warning", "bg", "text"],
  ["text-tertiary", "bg", "large"], ["accent-ink", "bg", "control"],
];

// "#rrggbb" or "rgba(r, g, b, a)" as [r, g, b] or [r, g, b, a].
const parse = (value) => value.startsWith("#")
  ? [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16))
  : value.match(/[\d.]+/g).map(Number);
function solid(value, ground) {
  const [r, g, b, alpha = 1] = parse(value);
  const under = parse(ground);
  return [r, g, b].map((v, i) => Math.round(alpha * v + (1 - alpha) * under[i]));
}
const lum = (rgb) => {
  const [r, g, b] = rgb.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
function ratio(theme, fg, bg) {
  const ground = theme[bg];
  const [a, b] = [lum(solid(theme[fg], ground)), lum(parse(ground).slice(0, 3))].sort((m, n) => n - m);
  return (a + 0.05) / (b + 0.05);
}
// Every pair below its threshold, as a message with both token names.
const contrastProblems = (colors, pairs) =>
  Object.entries(colors).flatMap(([name, theme]) =>
    pairs.filter(([fg, bg, kind]) => ratio(theme, fg, bg) < MIN[kind])
      .map(([fg, bg, kind]) => `${name}: ${fg} on ${bg} is ${ratio(theme, fg, bg).toFixed(2)}, needs ${MIN[kind]}`));

// The generated contrast table as it stands in docs/brand/06.
const contrastTable = (colors) => [
  "| Pair | Threshold | Dark | Light |",
  "| --- | --- | --- | --- |",
  ...PAIRS.map(([fg, bg, kind]) =>
    `| \`${fg}\` on \`${bg}\` | ${LABEL[kind]} | ${ratio(colors.dark, fg, bg).toFixed(2)} | ${ratio(colors.light, fg, bg).toFixed(2)} |`),
].join("\n");

test("Typrollen-Tokens sind vollständig und additiv", () => {
  assert.deepEqual(roleProblems(tokens.foundation), []);
  for (const group of GROUPS) assert.deepEqual(Object.keys(tokens.foundation[group]), ROLES, group);
  const size = tokens.foundation["type-size"];
  assert.equal(size.body, "17px");
  assert.equal(size.small, "14px");
  assert.equal(size.label, "12px");
  assert.equal(tokens.foundation["type-weight"].label, "400");
  assert.equal(tokens.foundation["type-tracking"].label, "0.08em");
  for (const role of ROLES.slice(0, 5)) {
    assert.equal(tokens.foundation["type-weight"][role], "500", role);
    assert.equal(tokens.foundation["type-tracking"][role], "-0.035em", role);
  }
  assert.deepEqual(Object.keys(tokens.foundation).filter((k) => !GROUPS.includes(k)),
    ["space", "font-size", "line-height", "breakpoint", "grid-columns", "grid-gap", "focus", "duration", "easing", "distance", "stagger", "blur", "wait-threshold", "loop-spinner", "loop-skeleton", "z", "target-min"]);
});

test("fehlt eine Rolle, schlägt der Rollen-Test fehl", () => {
  const copy = structuredClone(tokens.foundation);
  delete copy["type-size"]["heading-m"];
  assert.deepEqual(roleProblems(copy), ['type-size: role "heading-m" is missing']);
});

test("tokens.css ist aktuell, jede Rolle genau einmal", () => {
  const out = read("tokens.css");
  assert.equal(out, css());
  for (const group of GROUPS)
    for (const role of ROLES) assert.equal(out.split(`--${group}-${role}:`).length - 1, 1, `${group}-${role}`);
});

test("Regression: bestehende Tokens unverändert", () => {
  const f = tokens.foundation;
  assert.deepEqual(f["font-size"], { xs: "12px", sm: "13px", md: "16px", lg: "18px", xl: "24px" });
  assert.deepEqual(f["line-height"], { tight: "1.2", normal: "1.5" });
  assert.deepEqual(tokens.font.weight, { text: 400, headline: 500 });
  assert.equal(tokens.radius, 0);
  assert.deepEqual(tokens.color, COLOR);
});

test("keine neuen Farbschlüssel", () => {
  assert.deepEqual(Object.keys(tokens.color.dark), Object.keys(COLOR.dark));
  assert.deepEqual(Object.keys(tokens.color.light), Object.keys(COLOR.light));
});

test("alle freigegebenen Paare erreichen ihre Schwelle", () => {
  assert.deepEqual(contrastProblems(tokens.color, PAIRS), []);
});

test("ein Paar unter der Schwelle schlägt fehl", () => {
  const seeded = [["text-tertiary", "surface-3", "text"]];
  const problems = contrastProblems(tokens.color, seeded);
  assert.equal(problems.length, 1);
  assert.match(problems[0], /^light: text-tertiary on surface-3 is 4\.\d\d, needs 4\.5$/);
});

test("docs/brand/06 enthält die generierte Kontrasttabelle", () => {
  assert.ok(read("docs/brand/06-color-palette.md").includes(contrastTable(tokens.color)), "table in 06 is missing or outdated");
});

test("jedes Medium nennt Regel und Fallback", () => {
  const hierarchy = read("docs/brand/05-typeface-hierarchy.md");
  for (const medium of ["Website", "Apps", "Social", "Print"]) {
    const start = hierarchy.indexOf(`\n### ${medium}\n`);
    assert.ok(start >= 0, `05: medium ${medium} is missing`);
    const rest = hierarchy.slice(start + 1);
    const end = rest.slice(4).search(/^#{2,3} /m);
    const part = end < 0 ? rest : rest.slice(0, end + 4);
    assert.match(part, /^Rule: .+/m, `05 ${medium}: rule`);
    assert.match(part, /^Fallback: .+/m, `05 ${medium}: fallback`);
    for (const role of ROLES) assert.ok(part.includes(`| \`${role}\` |`), `05 ${medium}: role ${role}`);
  }
  for (const file of ["04-primary-typeface.md", "06-color-palette.md"])
    assert.match(read(`docs/brand/${file}`), /\n## Fallback\n\n\S/, file);
});

test("Sprache und Richtung", () => {
  const text = read("docs/brand/04-primary-typeface.md");
  const row = text.split("\n").find((line) => line.startsWith("| Language and direction |"));
  for (const code of ["EN", "DE", "AR", "FA"]) assert.ok(row.includes(code), code);
  assert.match(row, /lockup stays left to right/i);
});

test("Beispielseite zeigt jede Rolle", () => {
  const page = read("examples/brand/type-and-colour.html");
  assert.ok(page.includes('href="../../tokens.css"') && page.includes('href="../../fonts.css"'));
  for (const role of ROLES) assert.ok(page.includes(`data-role="${role}"`), role);
  for (const token of Object.keys(tokens.color.dark)) assert.ok(page.includes(`data-token="${token}"`), token);
});
