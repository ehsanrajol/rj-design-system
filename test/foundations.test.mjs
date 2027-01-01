// Foundations ab 1.3.0. Die bestehenden Token-Tests (tokens.test.mjs) bleiben unverändert.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { css } from "../scripts/build.mjs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const tokens = JSON.parse(read("tokens.json"));
const f = tokens.foundation;
const px = (v) => Number.parseInt(v, 10);

test("Breakpoints: 320, 390, 768, 1024, 1440 px", () => {
  assert.deepEqual(Object.values(f.breakpoint).map(px), [320, 390, 768, 1024, 1440]);
});

test("Column grid: 4, 8, 12 columns; the gaps are steps of the spacing scale", () => {
  assert.deepEqual(f["grid-columns"], { sm: "4", md: "8", lg: "12" });
  assert.deepEqual(f["grid-gap"], { sm: f.space["4"], md: f.space["4"], lg: f.space["5"] });
});

test("Abstände wachsen streng, Klickziel 44 px, Radius bleibt 0", () => {
  const space = Object.values(f.space).map(px);
  assert.ok(space.every((v, i) => i === 0 || v > space[i - 1]));
  assert.equal(f["target-min"], "44px");
  assert.equal(tokens.radius, 0);
});

test("Schriftgrößen, Zeilenhöhen, Übergänge und Ebenen sind vollständig", () => {
  assert.deepEqual(Object.keys(f["font-size"]), ["xs", "sm", "md", "lg", "xl"]);
  assert.deepEqual(Object.keys(f["line-height"]), ["tight", "normal"]);
  assert.deepEqual(Object.keys(f.duration), ["fast", "normal", "slow", "stage"]);
  const z = Object.values(f.z).map(Number);
  assert.ok(z.every((v, i) => i === 0 || v > z[i - 1]), "z-index steigt");
  assert.match(f.focus.ring, /var\(--accent-ink\)/);
  assert.deepEqual(tokens.font.weight, { text: 400, headline: 500 });
});

test("tokens.css enthält jedes Foundation-Token genau einmal (themenunabhängig)", () => {
  const out = read("tokens.css");
  assert.equal(out, css());
  for (const [name, value] of Object.entries(f))
    for (const key of typeof value === "object" ? Object.keys(value).map((k) => `${name}-${k}`) : [name])
      assert.equal(out.split(`--${key}:`).length - 1, 1, key);
});

test("Bausteine nutzen nur Tokens: keine festen Farbwerte, kein Radius außer 0", () => {
  const style = read("src/components.css").replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(style, /#[0-9a-fA-F]{3,8}\b/);
  assert.doesNotMatch(style, /\b(rgb|rgba|hsl|hsla)\(/);
  assert.doesNotMatch(style, /border-radius:\s*(?!\s|var\(--radius\))/);
  assert.match(style, /prefers-reduced-motion/);
});

test("Beispielseite zeigt jeden Baustein, Überblick hat vier Ansichten", () => {
  const page = read("examples/components/index.html");
  for (const fn of ["createButton", "createIconButton", "createLink", "createField", "createChoice", "createSwitch", "createBadge",
    "createStatus", "createAvatar", "createDivider", "createSpinner", "createTooltip", "createIcon"])
    assert.ok(page.includes(`${fn}(`), fn);
  const overview = read("examples/components/overview.html");
  assert.equal(overview.match(/<iframe/g).length, 4);
  for (const [w, t] of [[390, "dark"], [390, "light"], [1440, "dark"], [1440, "light"]])
    assert.ok(overview.includes(`theme=${t}" width="${w}"`), `${t} ${w}`);
  assert.ok(readdirSync(new URL("../examples/components/", import.meta.url)).includes("index.html"));
});
