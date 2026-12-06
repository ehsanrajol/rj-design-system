// Generates tokens.css from tokens.json. `--check` fails when tokens.css is stale.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const tokens = JSON.parse(readFileSync(new URL("tokens.json", root), "utf8"));

const vars = (set, indent) =>
  Object.entries(set).map(([k, v]) => `${indent}--${k}: ${v};`).join("\n");

// Theme-independent foundations (since 1.3.0): a group { k: v } becomes --group-k, a single value becomes --name.
// Font weights stay --font-weight-text/-headline (unchanged).
const foundation = (groups = {}) =>
  Object.entries(groups).flatMap(([name, value]) =>
    typeof value === "object"
      ? Object.entries(value).map(([k, v]) => `  --${name}-${k}: ${v};`)
      : [`  --${name}: ${value};`]);

export function css(t = tokens) {
  const base = [
    `  --font-sans: ${t.font.stack};`,
    `  --font-weight-text: ${t.font.weight.text};`,
    `  --font-weight-headline: ${t.font.weight.headline};`,
    `  --radius: ${t.radius};`,
    ...foundation(t.foundation),
  ].join("\n");
  return `/* RJ. Design System – generated from tokens.json, do not edit by hand. */

/* Dark (default) */
:root {
${base}
${vars(t.color.dark, "  ")}
  color-scheme: dark;
}

/* Light */
:root[data-theme="light"] {
${vars(t.color.light, "  ")}
  color-scheme: light;
}

/* System: follows the device */
@media (prefers-color-scheme: light) {
  :root[data-theme="system"] {
${vars(t.color.light, "    ")}
    color-scheme: light;
  }
}
`;
}

// Metadata (EHS-2360): meta/*.json hold lists of items; docs, AI context and the reference page are generated from them.
// Entscheidung von EOS: schema, validation and generators live in this file (no new .mjs file, so no copy-list trap).
// Entscheidung von EOS: each meta file holds a list of items (two files for tokens), not one file per item.
const STATES = ["default", "hover", "focus", "active", "disabled", "loading", "error", "empty", "success"];
const API_KEYS = ["props", "attributes", "slots", "events"];
const GENERATED = "<!-- Generated from meta/*.json by scripts/build.mjs, do not edit by hand. -->";

const tokenAt = (path, t) => path.split(".").reduce((o, k) => o?.[k], t);
const isText = (v) => typeof v === "string" && v.trim() !== "";
const isList = (v) => Array.isArray(v) && v.length > 0 && v.every(isText);

export function validateItem(item, t = tokens) {
  const it = item ?? {};
  const label = isText(it.id) ? it.id : "(no id)";
  const errors = [];
  const bad = (name) => errors.push(`meta item ${label}: missing or empty "${name}"`);
  for (const name of ["id", "kind", "purpose", "since", "uxWriting"]) if (!isText(it[name])) bad(name);
  if (typeof it.accessibility !== "object" || it.accessibility === null) bad("accessibility");
  else for (const name of ["role", "name", "keyboard"]) if (!isText(it.accessibility[name])) bad(`accessibility.${name}`);
  if (typeof it.api !== "object" || it.api === null) bad("api");
  else for (const name of API_KEYS) if (!Array.isArray(it.api[name])) bad(`api.${name}`);
  if (typeof it.states !== "object" || it.states === null) bad("states");
  else for (const name of STATES) {
    const s = it.states[name];
    if (typeof s?.applies !== "boolean" || typeof s?.notes !== "string") bad(`states.${name}`);
  }
  for (const name of ["do", "dont"]) if (!isList(it[name])) bad(name);
  if (it.kind === "token") {
    if (!isText(it.tokenPath)) bad("tokenPath");
    else if (typeof tokenAt(it.tokenPath, t) !== "object") errors.push(`meta item ${label}: tokenPath "${it.tokenPath}" not found in tokens.json`);
  }
  return errors;
}

export function loadMeta(dir = new URL("meta/", root), t = tokens) {
  const items = readdirSync(dir).filter((f) => f.endsWith(".json")).sort()
    .flatMap((f) => JSON.parse(readFileSync(new URL(f, dir), "utf8")));
  const errors = items.flatMap((item) => validateItem(item, t));
  const seen = new Set();
  for (const { id } of items) {
    if (seen.has(id)) errors.push(`meta item ${id}: duplicate "id"`);
    seen.add(id);
  }
  if (errors.length) throw new Error(errors.join("\n"));
  return items;
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const source = (item, t) =>
  item.tokenPath ? `tokens.json, path ${item.tokenPath} (${Object.keys(tokenAt(item.tokenPath, t)).length} tokens)` : "";

const section = (item, t) => [
  `## ${item.id}`,
  "",
  `- Kind: ${item.kind}`,
  `- Source: ${source(item, t)}`,
  `- Since: ${item.since}`,
  `- Purpose: ${item.purpose}`,
  `- Accessibility: role ${item.accessibility.role}; name ${item.accessibility.name}; keyboard ${item.accessibility.keyboard}`,
  `- States: ${STATES.filter((s) => item.states[s].applies).join(", ") || "none"}`,
  "- Do:",
  ...item.do.map((d) => `  - ${d}`),
  "- Don't:",
  ...item.dont.map((d) => `  - ${d}`),
  `- UX writing: ${item.uxWriting}`,
].join("\n") + "\n";

// Entscheidung von EOS: only kind "token" exists so far, so there is one rule file (ai/tokens.md); other kinds get their own file later.
export function outputs(items, version, t = tokens) {
  const list = items.filter((i) => i.kind === "token");
  const body = list.map((i) => section(i, t)).join("\n");
  const title = `RJ. Design System ${version}`;
  return {
    "docs/reference/tokens.md": `# ${title}: token reference\n\n${GENERATED}\n\n${body}`,
    "ai/index.md": `# ${title}: AI context\n\n${GENERATED}\n\nOne rule file per area. Read this index first, then only the file you need.\n\n- [tokens.md](tokens.md): ${list.length} items\n${list.map((i) => `  - ${i.id}: ${i.purpose}`).join("\n")}\n`,
    "ai/tokens.md": `# ${title}: tokens\n\n${GENERATED}\n\n${body}`,
    "examples/reference/index.html": `<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}: reference</title>
  ${GENERATED}
  <link rel="stylesheet" href="../../fonts.css">
  <link rel="stylesheet" href="../../tokens.css">
  <style>
    body { margin: 0; padding: var(--space-4); background: var(--bg); color: var(--text); font-family: var(--font-sans); font-size: var(--font-size-md); line-height: var(--line-height-normal); }
    h1, h2 { font-weight: var(--font-weight-headline); }
    section { margin-bottom: var(--space-5); }
  </style>
</head>
<body>
  <h1>${title}: reference</h1>
${list.map((i) => `  <section id="${esc(i.id)}">
    <h2>${esc(i.id)}</h2>
    <p>${esc(i.purpose)}</p>
    <p>Source: ${esc(source(i, t))}. Since ${esc(i.since)}.</p>
  </section>`).join("\n")}
</body>
</html>
`,
  };
}

export const writeOutputs = (outs, dir = root) => {
  for (const [file, content] of Object.entries(outs)) {
    mkdirSync(dirname(fileURLToPath(new URL(file, dir))), { recursive: true });
    writeFileSync(new URL(file, dir), content);
  }
};

export const staleFiles = (outs, dir = root) =>
  Object.keys(outs).filter((file) => !existsSync(new URL(file, dir)) || readFileSync(new URL(file, dir), "utf8") !== outs[file]);

const version = JSON.parse(readFileSync(new URL("package.json", root), "utf8")).version;
const target = new URL("tokens.css", root);
if (process.argv.includes("--check")) {
  const stale = [];
  if (readFileSync(target, "utf8") !== css()) stale.push("tokens.css");
  stale.push(...staleFiles(outputs(loadMeta(), version)));
  if (stale.length) {
    console.error(`${stale.join(", ")} stale: run npm run build.`);
    process.exit(1);
  }
} else if (process.argv[1] === new URL(import.meta.url).pathname) {
  writeFileSync(target, css());
  writeOutputs(outputs(loadMeta(), version));
}
