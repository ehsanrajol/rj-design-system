// RJ. Konformitätsprüfungen (EHS-2305): deterministische, wiederverwendbare Prüfungen gegen den Assurance-Vertrag (contract.js).
// Entscheidung von EOS: Reine Funktionen ohne Browser und ohne Dienste; sie liefern Befunde, die Ausführung (Dateien lesen, Seiten rendern) bleibt bei der aufrufenden App.
// Entscheidung von EOS: Visuelle und funktionale Prüfungen sind generische Hüllen (Schnappschuss-Vergleich, Szenarien); der Aufrufer nennt die Regel-ID, weil der Vertrag dafür keine eigenen Regeln hat.
// Entscheidung von EOS: Anrede- und Terminologieregeln melden unter RJ-UXW-002 bzw. RJ-UXW-001, statt den Vertrag um neue IDs zu erweitern.
// Statische Prüfungen sind Heuristiken: Sie belegen keine WCAG-Konformität und ersetzen keine manuelle Prüfung.
import { readFileSync } from "node:fs";
import { CONTRACT_VERSION, getRule } from "./contract.js";
import * as components from "./components.js";
import * as composites from "./composites.js";
import * as appShell from "./app-shell.js";

export const REPORT_SCHEMA = 1;
export const DISCLAIMER =
  "Automated static and scripted checks only; a clean report is not a statement of WCAG or full design-system conformance.";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
export const installedVersion = () => JSON.parse(read("../package.json")).version;

const KNOWN_COMPONENTS = new Set(
  [components, composites, appShell].flatMap((m) => Object.keys(m)).filter((n) => /^create[A-Z]/.test(n)));

// Entscheidung von EOS: Veraltete Komponenten sind eine übergebene Liste { name: Ersatz }; im Paket ist derzeit keine als veraltet markiert.
export const DEPRECATED_COMPONENTS = Object.freeze({});

// Entscheidung von EOS: Startliste aus docs/ux-writing.md (Anrede "Sie", keine "User"/"Kunde" in Meldungen); Apps ergänzen eigene Freigaben.
export const TERMINOLOGY = Object.freeze({
  de: Object.freeze([
    Object.freeze({ avoid: "User", use: "Nutzende" }),
    Object.freeze({ avoid: "Kunde", use: "Nutzende" }),
  ]),
  en: Object.freeze([]),
});

function finding(ruleId, { file, route, line, message }) {
  const rule = getRule(ruleId);
  if (!rule) throw new TypeError(`Unknown rule id: ${ruleId}`);
  const f = { ruleId, severity: rule.severity, file, message };
  if (route !== undefined) f.route = route;
  if (line !== undefined) f.line = line;
  return f;
}

const lineOf = (text, index) => text.slice(0, index).split("\n").length;
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));

// Motion written by hand (RJ-TOK-001): a time other than 0, a curve, or a non-zero length.
// Entscheidung von EOS: Durations, delays and curves are checked in transition* and animation* only; a distance is checked inside @keyframes only, because a position at rest (for example the switch thumb) is no movement.
const MOTION_PROP = /^(?:transition|animation)(?:-[a-z-]+)?$/i;
const HAND_TIME = /(?<![\w.-])(?:\d*\.\d*[1-9]\d*|[1-9]\d*(?:\.\d*)?)m?s\b/i;
const HAND_CURVE = /\b(?:cubic-bezier|steps)\(|(?<![\w-])(?:ease(?:-in)?(?:-out)?|linear|step-start|step-end)(?![\w-])/i;
const HAND_LENGTH = /(?<![\w.-])-?(?:\d*\.\d*[1-9]\d*|[1-9]\d*(?:\.\d*)?)(?:px|rem|em|vh|vw|%)/i;

function checkMotion(css, file) {
  const out = [];
  const text = stripComments(String(css));
  text.split("\n").forEach((row, i) => {
    for (const [, prop, value] of row.matchAll(/([a-z-]+)\s*:\s*([^;}]+)/gi)) {
      if (!MOTION_PROP.test(prop)) continue;
      const bare = value.replace(/var\([^)]*\)/g, "");
      if (HAND_TIME.test(bare))
        out.push(finding("RJ-TOK-001", { file, line: i + 1, message: `Hard-coded duration or delay in "${prop}"; use a duration token.` }));
      if (HAND_CURVE.test(bare))
        out.push(finding("RJ-TOK-001", { file, line: i + 1, message: `Hard-coded curve in "${prop}"; use an easing token.` }));
    }
  });
  for (const block of text.matchAll(/@keyframes[^{]*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g)) {
    const bodyStart = block.index + block[0].indexOf("{") + 1;
    for (const m of block[1].matchAll(/\b(transform|translate)\s*:\s*([^;}]+)/gi))
      if (HAND_LENGTH.test(m[2].replace(/var\([^)]*\)/g, "")))
        out.push(finding("RJ-TOK-001", { file, line: lineOf(text, bodyStart + m.index), message: `Hard-coded distance in "${m[1]}"; use a distance token.` }));
  }
  return out;
}

// RJ-TOK-001/003/004: harte Farbwerte, Eckenradius und Schriftgewichte im CSS; RJ-TOK-001 auch für Bewegung (Dauer, Kurve, Weg, Verzögerung).
export function checkTokens(css, { file } = {}) {
  const out = [];
  stripComments(String(css)).split("\n").forEach((text, i) => {
    const line = i + 1;
    const decl = /([a-z-]+)\s*:\s*([^;}]+)/gi;
    for (const [, prop, value] of text.matchAll(decl)) {
      const bare = value.replace(/var\([^)]*\)/g, "");
      if (/#[0-9a-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\(/i.test(bare))
        out.push(finding("RJ-TOK-001", { file, line, message: `Hard-coded color in "${prop}"; use a color token.` }));
      if (/^border(?:-[a-z]+)*-radius$/i.test(prop) && /[1-9]/.test(bare))
        out.push(finding("RJ-TOK-004", { file, line, message: `Rounded corners in "${prop}"; the radius token is 0.` }));
      if (prop.toLowerCase() === "font-weight" && !/^\s*(?:400|500|normal|inherit|initial)?\s*$/.test(bare))
        out.push(finding("RJ-TOK-003", { file, line, message: `font-weight "${value.trim()}" is not 400 or 500.` }));
    }
  });
  return [...out, ...checkMotion(css, file)];
}

// Spacing and type size (RJ-TOK-001) and viewport steps (RJ-PAT-004). Separate from checkTokens, so an app that updates
// keeps a green gate and turns this check on once its gaps are closed.
const SPACING = /(?<![\w$-])((?:margin|padding)(?:-[a-z-]+)?|(?:row-|column-|grid-)?gap)\s*:\s*([^;{}]+)/gi;
const TYPE_SIZE = /(?<![\w$-])(font-size|font)\s*:\s*([^;{}]+)/gi;
const LENGTH = /(?<![\w.-])-?(\d*\.?\d+)(px|rem|em)\b/gi;
const WIDTH_QUERY = /\b(?:min-|max-)?width\s*(?::|[<>]=?)\s*(\d*\.?\d+)(px|r?em)\b/gi;
const STEPS = [768, 1024, 1440];

export function checkScale(css, { file } = {}) {
  const out = [];
  stripComments(String(css)).split("\n").forEach((text, i) => {
    const line = i + 1;
    const lengths = (value) => [...value.replace(/var\([^()]*\)/g, "").matchAll(LENGTH)].filter((m) => Number(m[1]) !== 0).map((m) => m[0]);
    for (const [, prop, value] of text.matchAll(SPACING))
      for (const literal of lengths(value))
        // A 1px pull-back hides an element from view but not from screen readers; that is no spacing.
        if (literal !== "-1px")
          out.push(finding("RJ-TOK-001", { file, line, message: `Hard-coded spacing ${literal} in "${prop}"; use a --space-* token.` }));
    for (const [, prop, value] of text.matchAll(TYPE_SIZE))
      if (lengths(value).length)
        out.push(finding("RJ-TOK-001", { file, line, message: `Hard-coded type size ${lengths(value)[0]} in "${prop}"; use a --type-size-* or --font-size-* token.` }));
    if (/@media/i.test(text))
      for (const [query, number, unit] of text.matchAll(WIDTH_QUERY)) {
        const px = Number(number) * (unit.toLowerCase() === "px" ? 1 : 16);
        // 767, 767.98 and 768 are the sides of one step.
        if (!STEPS.some((step) => px >= step - 1 && px <= step))
          out.push(finding("RJ-PAT-004", { file, line, message: `"${query}" is no viewport step; switch at ${STEPS.join(", ")}.` }));
      }
  });
  return out;
}

// RJ-PAT-006: the rendered markup of one view. Markup with hidden alternatives is a case for a look, so this is a warning.
export function checkHierarchy(html, { file, route } = {}) {
  const text = String(html).replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, " "));
  const out = [];
  const titles = [...text.matchAll(/<h1[\s>]/gi)];
  if (titles.length !== 1)
    out.push(finding("RJ-PAT-006", { file, route, line: lineOf(text, titles[1]?.index ?? 0), message: `${titles.length} main titles (h1); a view has one.` }));
  const primary = [...text.matchAll(/<(?:button|a)\b[^>]*\brj-btn--primary\b[^>]*>/gi)];
  if (primary.length > 1)
    out.push(finding("RJ-PAT-006", { file, route, line: lineOf(text, primary[1].index), message: `${primary.length} primary buttons; a view has one at most.` }));
  return out;
}

// RJ-API-001..004 und RJ-A11Y-003: Komponentenaufrufe im Quelltext.
export function checkApiUsage(source, { file, deprecated = DEPRECATED_COMPONENTS } = {}) {
  const out = [];
  const text = String(source);
  const enums = [
    ["variant", components.BUTTON_VARIANTS, "RJ-API-001"],
    ["size", components.SIZES, "RJ-API-002"],
    ["tone", components.TONES, "RJ-API-003"],
  ];
  for (const m of text.matchAll(/\b(create[A-Z]\w*)\s*\(/g)) {
    const name = m[1];
    const line = lineOf(text, m.index);
    if (Object.hasOwn(deprecated, name))
      out.push(finding("RJ-API-004", { file, line, message: `${name} is deprecated; use ${deprecated[name]}.` }));
    else if (!KNOWN_COMPONENTS.has(name))
      out.push(finding("RJ-API-004", { file, line, message: `${name} is not a component of this package.` }));
  }
  for (const [, key, value, index] of [...text.matchAll(/\b(variant|size|tone)\s*:\s*["']([^"']*)["']/g)].map((m) => [m[0], m[1], m[2], m.index])) {
    const [, allowed, ruleId] = enums.find(([k]) => k === key);
    if (!allowed.includes(value))
      out.push(finding(ruleId, { file, line: lineOf(text, index), message: `${key} "${value}" is not one of: ${allowed.join(", ")}.` }));
  }
  for (const m of text.matchAll(/createIconButton\s*\(\s*\{([^}]*)\}/g))
    if (!/\blabel\s*:/.test(m[1]))
      out.push(finding("RJ-A11Y-003", { file, line: lineOf(text, m.index), message: "createIconButton needs a label." }));
  return out;
}

// RJ-A11Y-003: Schaltflächen ohne Text und ohne zugänglichen Namen im gerenderten Markup einer Route.
export function checkMarkup(html, { file, route } = {}) {
  const out = [];
  const text = String(html);
  for (const m of text.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const named = /\baria-label(?:ledby)?\s*=\s*["'][^"']+["']/i.test(m[1]) || /\btitle\s*=\s*["'][^"']+["']/i.test(m[1]);
    const visible = m[2].replace(/<svg[\s\S]*?<\/svg>|<[^>]+>/gi, "").trim();
    if (!named && !visible)
      out.push(finding("RJ-A11Y-003", { file, route, line: lineOf(text, m.index), message: "Button has no accessible name." }));
  }
  return out;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// RJ-UXW-001/002: Texte je Sprache. entries: [{ text, kind?: "error" | "button", file?, route? }]
export function checkWriting(entries, { locale = "de", terminology = TERMINOLOGY } = {}) {
  const out = [];
  const lang = String(locale).toLowerCase().split("-")[0];
  if (!Object.hasOwn(terminology, lang))
    return [finding("RJ-UXW-001", { message: `No writing rules for locale "${locale}"; texts were not checked.` })];
  for (const { text = "", kind, file, route } of entries) {
    const at = { file, route };
    if (text.includes("⟦"))
      out.push(finding("RJ-UXW-001", { ...at, message: `Unknown text key placeholder in "${text}".` }));
    if (lang === "de" && /\b(?:du|dein\w*|dir|dich)\b/i.test(text))
      out.push(finding("RJ-UXW-002", { ...at, message: `Informal address in "${text}"; use "Sie".` }));
    if (kind === "button" && /^\s*(?:ok|okay)\s*$/i.test(text))
      out.push(finding("RJ-UXW-002", { ...at, message: 'Button label "OK" does not name the action.' }));
    if (kind === "error" && (/^\s*(?:fehler|error)\b[\s\d:.!-]*$/i.test(text) || text.trim().split(/\s+/).length < 3))
      out.push(finding("RJ-UXW-002", { ...at, message: `Error "${text}" gives no cause and no next step.` }));
    for (const { avoid, use } of terminology[lang])
      if (new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(avoid)}(?![\\p{L}\\p{N}])`, "iu").test(text))
        out.push(finding("RJ-UXW-001", { ...at, message: `Term "${avoid}" is not approved; use "${use}".` }));
  }
  return out;
}

// Visuelle Regression: vergleicht einen serialisierten Schnappschuss (Text, DOM-String, Hash) mit der Baseline.
// Entscheidung von EOS: Eine fehlende Baseline ist ein Befund, nie ein stilles Bestehen.
export function checkSnapshot({ ruleId, name, baseline, actual, file, route }) {
  if (baseline === undefined)
    return [finding(ruleId, { file, route, message: `Snapshot "${name}" has no baseline.` })];
  return baseline === actual
    ? []
    : [finding(ruleId, { file, route, message: `Snapshot "${name}" differs from its baseline.` })];
}

// Funktionale Interaktion: führt Szenarien nacheinander aus; ein Fehler ist ein Befund.
// scenarios: [{ name, ruleId, run: () => void | Promise<void>, file?, route? }]
export async function checkInteractions(scenarios) {
  const out = [];
  for (const { name, ruleId, run, file, route } of scenarios) {
    try {
      await run();
    } catch (error) {
      out.push(finding(ruleId, { file, route, message: `Interaction "${name}" failed: ${error?.message ?? error}` }));
    }
  }
  return out;
}

// Bericht: jeder Befund trägt Regel-ID, Datei/Route; der Bericht trägt die installierte Paketversion.
export function createReport(findings, { packageVersion = installedVersion() } = {}) {
  const sorted = [...findings].sort((a, b) =>
    `${a.file ?? ""}\0${a.route ?? ""}\0${a.line ?? 0}\0${a.ruleId}`.localeCompare(
      `${b.file ?? ""}\0${b.route ?? ""}\0${b.line ?? 0}\0${b.ruleId}`));
  const count = (s) => sorted.filter((f) => f.severity === s).length;
  return Object.freeze({
    schema: REPORT_SCHEMA,
    packageVersion,
    contractVersion: CONTRACT_VERSION,
    disclaimer: DISCLAIMER,
    summary: { error: count("error"), warning: count("warning") },
    ok: count("error") === 0,
    findings: sorted,
  });
}

export const formatReport = (report) =>
  [`rj-design-system ${report.packageVersion} (contract ${report.contractVersion}): ${report.summary.error} errors, ${report.summary.warning} warnings`,
    ...report.findings.map((f) =>
      `${f.file ?? "-"}${f.line ? `:${f.line}` : ""}${f.route ? ` [${f.route}]` : ""} ${f.ruleId} ${f.severity}: ${f.message}`),
    report.disclaimer].join("\n");
