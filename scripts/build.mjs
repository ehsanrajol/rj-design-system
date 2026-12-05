// Generates tokens.css from tokens.json. `--check` fails when tokens.css is stale.
import { readFileSync, writeFileSync } from "node:fs";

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

const target = new URL("tokens.css", root);
if (process.argv.includes("--check")) {
  if (readFileSync(target, "utf8") !== css()) {
    console.error("tokens.css is stale: run npm run build.");
    process.exit(1);
  }
} else if (process.argv[1] === new URL(import.meta.url).pathname) {
  writeFileSync(target, css());
}
