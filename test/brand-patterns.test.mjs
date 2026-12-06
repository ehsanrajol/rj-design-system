// Brand standard areas 7 and 8 (EHS-2377): pattern generators, imagery and pattern docs, example page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  PATTERN_CROPS, PATTERN_DENSITIES, PATTERN_GROUNDS, PATTERN_LIMITS, PATTERN_NAMES, patternOptions, patternSvg,
} from "../src/patterns.js";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const tokens = JSON.parse(read("tokens.json"));
const pkg = JSON.parse(read("package.json"));
const GROUNDS = Object.keys(PATTERN_GROUNDS);
const DENSITIES = Object.keys(PATTERN_DENSITIES);
const CROPS = Object.keys(PATTERN_CROPS);

// "#rrggbb" or "rgba(r, g, b, a)" as [hex, alpha].
function token(value) {
  if (value.startsWith("#")) return [value, 1];
  const [r, g, b, a] = value.match(/[\d.]+/g).map(Number);
  return [`#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`, a];
}
// Contrast (WCAG 2.x) of a colour with alpha over its ground, rounded per channel like a browser does.
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (c) => {
  const [r, g, b] = c.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
function ratio([hex, alpha], ground) {
  const under = rgb(ground);
  const mixed = rgb(hex).map((v, i) => Math.round(alpha * v + (1 - alpha) * under[i]));
  const [a, b] = [lum(mixed), lum(under)].sort((m, n) => n - m);
  return (a + 0.05) / (b + 0.05);
}
// Limits of docs/brand/08: the pattern stays below 3:1, the stressed period reaches 3:1.
const LIMIT = 3;
function contrastTable() {
  const rows = GROUNDS.map((name) => {
    const g = PATTERN_GROUNDS[name];
    return `| \`${name}\` | ${ratio(g.line, g.ground).toFixed(2)} | ${ratio([g.stress, 1], g.ground).toFixed(2)} |`;
  });
  return ["| Ground | Period | Stressed period |", "| --- | --- | --- |", ...rows].join("\n");
}

test("one pattern, three grounds, three densities, four named crops", () => {
  assert.deepEqual(PATTERN_NAMES, ["period"]);
  assert.deepEqual(GROUNDS, ["light", "dark", "accent"]);
  assert.deepEqual(PATTERN_DENSITIES, { low: 120, medium: 80, high: 48 });
  assert.deepEqual(PATTERN_CROPS, { "4:5": [1080, 1350], "1:1": [1080, 1080], "9:16": [1080, 1920], cover: [2000, 667] });
});

test("the same input gives the same output, for every pattern, ground, density and crop", () => {
  const seen = new Set();
  for (const name of PATTERN_NAMES) for (const ground of GROUNDS) for (const density of DENSITIES) for (const crop of CROPS) {
    const options = { ground, density, crop, seed: 7 };
    const svg = patternSvg(name, options);
    assert.equal(svg, patternSvg(name, { ...options }), `${name} ${ground} ${density} ${crop}`);
    const [w, h] = PATTERN_CROPS[crop];
    assert.ok(svg.startsWith(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" focusable="false">`));
    assert.ok(svg.endsWith("</svg>"));
    seen.add(svg);
  }
  assert.equal(seen.size, PATTERN_NAMES.length * GROUNDS.length * DENSITIES.length * CROPS.length, "every combination differs");
});

test("defaults: light, medium, 4:5, seed 1", () => {
  for (const name of PATTERN_NAMES) assert.equal(patternSvg(name), patternSvg(name, { ground: "light", density: "medium", crop: "4:5", seed: 1, clear: [] }));
  assert.deepEqual(patternOptions("period"), { name: "period", ground: "light", density: "medium", width: 1080, height: 1350, seed: 1, clear: [] });
});

test("the seed changes the picture; seed 0 draws no stressed period", () => {
  for (const name of PATTERN_NAMES) {
    assert.notEqual(patternSvg(name, { seed: 1 }), patternSvg(name, { seed: 2 }), name);
    const stress = PATTERN_GROUNDS.light.stress;
    assert.equal(patternSvg(name, { seed: 0 }).split(`fill="${stress}"`).length - 1, 0, `${name}: seed 0`);
    for (const seed of [1, 2, 3, 50, 9999]) assert.equal(patternSvg(name, { seed }).split(`fill="${stress}"`).length - 1, 1, `${name}: one stressed period at seed ${seed}`);
  }
});

test("the stressed period is twice the grey period and sits exactly on a grid point (owner, 06.12.2026)", () => {
  for (const density of ["low", "medium", "high"]) for (const seed of [1, 7, 42]) {
    const svg = patternSvg("period", { density, seed });
    const grey = /<pattern [^>]*><circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/.exec(svg).slice(1).map(Number);
    const blue = /<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="#192bc2"/.exec(svg).slice(1).map(Number);
    const [px, py] = /<pattern [^>]*x="(-?[\d.]+)" y="(-?[\d.]+)"/.exec(svg).slice(1).map(Number);
    const cell = { low: 120, medium: 80, high: 48 }[density];
    assert.ok(Math.abs(blue[2] - 2 * grey[2]) < 0.02, `${density}/${seed}: radius ${blue[2]} is twice ${grey[2]}`);
    for (const [c, o, g] of [[blue[0], px, grey[0]], [blue[1], py, grey[1]]]) {
      const k = (c - o - g) / cell;
      assert.ok(Math.abs(k - Math.round(k)) < 0.001, `${density}/${seed}: the stressed period sits on a grid point`);
    }
  }
});

test("a custom crop is accepted and sets the view box", () => {
  assert.ok(patternSvg("period", { crop: { width: 850, height: 550 } }).includes('viewBox="0 0 850 550"'));
});

test("a clear zone stays plain: no mark of the pattern inside it", () => {
  const zone = { x: 0, y: 240, width: 1080, height: 400 };
  const svg = patternSvg("period", { clear: [zone] });
  const cover = [...svg.matchAll(/<rect x="(-?[\d.]+)" y="(-?[\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="#f7f7f5"\/>/g)].map((m) => m.slice(1).map(Number));
  assert.ok(cover.some(([x, y, w, h]) => x <= zone.x && y <= zone.y && x + w >= zone.x + zone.width && y + h >= zone.y + zone.height && h % 80 === 0), "the zone is covered with the ground on whole cells");
  const [, cy] = /<circle cx="([\d.]+)" cy="([\d.]+)" r="[\d.]+" fill="#192bc2"/.exec(svg).slice(1).map(Number);
  assert.ok(cy < zone.y || cy > zone.y + zone.height, "the stressed period is outside the zone");
  assert.equal(svg, patternSvg("period", { clear: [{ ...zone }] }));
});

test("the patterns the owner did not take are gone", () => {
  for (const name of ["monogram", "grid"]) assert.throws(() => patternSvg(name), /name must be one of period$/);
  assert.ok(!/monogram|MONOGRAM|SQUARE_SHARE/.test(read("src/patterns.js")));
});

test("invalid parameters are rejected with a TypeError that names the option", () => {
  const cases = [
    [() => patternSvg("stripes"), /name must be one of period$/],
    [() => patternSvg("period", null), /options must be an object/],
    [() => patternSvg("period", { colour: "red" }), /unknown option colour/],
    [() => patternSvg("period", { ground: "night" }), /options\.ground must be one of light, dark, accent/],
    [() => patternSvg("period", { ground: "toString" }), /options\.ground/],
    [() => patternSvg("period", { density: "dense" }), /options\.density must be one of low, medium, high/],
    [() => patternSvg("period", { crop: "16:9" }), /options\.crop must be one of 4:5, 1:1, 9:16, cover/],
    [() => patternSvg("period", { crop: { width: 10, height: 500 } }), /whole numbers from 48 to 8000/],
    [() => patternSvg("period", { crop: { width: 500.5, height: 500 } }), /whole numbers from 48 to 8000/],
    [() => patternSvg("period", { crop: { width: 500, height: 9000 } }), /whole numbers from 48 to 8000/],
    [() => patternSvg("period", { crop: null }), /options\.crop/],
    [() => patternSvg("period", { seed: -1 }), /options\.seed must be a whole number from 0 to 9999/],
    [() => patternSvg("period", { seed: 1.5 }), /options\.seed/],
    [() => patternSvg("period", { seed: "1" }), /options\.seed/],
    [() => patternSvg("period", { clear: {} }), /options\.clear must be a list of at most 4 zones/],
    [() => patternSvg("period", { clear: Array(5).fill({ x: 0, y: 0, width: 10, height: 10 }) }), /at most 4 zones/],
    [() => patternSvg("period", { clear: [{ x: 0, y: 0, width: 2000, height: 10 }] }), /options\.clear\[0\] must be \{ x, y, width, height \} in whole numbers inside the crop/],
    [() => patternSvg("period", { clear: [{ x: 0, y: 0, width: 0, height: 10 }] }), /options\.clear\[0\]/],
  ];
  for (const [run, message] of cases) assert.throws(run, (error) => error instanceof TypeError && /^RJ Pattern: /.test(error.message) && message.test(error.message));
  assert.equal(PATTERN_LIMITS.maxSeed, 9999);
});

test("every colour of a pattern is a token of this package", () => {
  const { dark, light } = tokens.color;
  assert.deepEqual(PATTERN_GROUNDS.light, { ground: light.bg, line: token(light["border-strong"]), stress: light.accent });
  assert.deepEqual(PATTERN_GROUNDS.dark, { ground: dark.bg, line: token(dark["border-strong"]), stress: dark["accent-ink"] });
  assert.deepEqual(PATTERN_GROUNDS.accent, { ground: light.accent, line: token(dark["border-strong"]), stress: light["accent-contrast"] });
  const allowed = new Set(GROUNDS.flatMap((name) => { const g = PATTERN_GROUNDS[name]; return [g.ground, g.line[0], g.stress]; }));
  for (const name of PATTERN_NAMES) for (const ground of GROUNDS) {
    for (const [, colour] of patternSvg(name, { ground }).matchAll(/(?:fill|stroke)="(#[0-9a-f]+)"/g)) assert.ok(allowed.has(colour), `${name} ${ground}: ${colour}`);
  }
});

test("no radii and no gradient: the only round shape is the brand period", () => {
  for (const name of PATTERN_NAMES) {
    const svg = patternSvg(name, { seed: 4 });
    assert.ok(!/\brx=|\bry=|Gradient|filter|<image|<text/.test(svg), name);
  }
  assert.ok(!/<path|<use|stroke=/.test(patternSvg("period", { seed: 4 })), "circles and ground only");
});

test("the pattern stays below 3:1 on its ground, the stressed period reaches 3:1", () => {
  for (const name of GROUNDS) {
    const g = PATTERN_GROUNDS[name];
    assert.ok(ratio(g.line, g.ground) < LIMIT, `${name}: line`);
    assert.ok(ratio([g.stress, 1], g.ground) >= LIMIT, `${name}: stress`);
  }
});

test("a pattern colour above the limit is reported", () => {
  assert.ok(ratio(["#17191c", 1], PATTERN_GROUNDS.light.ground) >= LIMIT, "ink on light would break the limit");
});

test("docs/brand/08 holds the generated contrast table", () => {
  assert.ok(read("docs/brand/08-graphic-patterns.md").includes(contrastTable()), `the table in docs/brand/08 is outdated:\n${contrastTable()}`);
});

test("docs/brand/07 and 08 are proposed and name rule, variants, fallback and the example page", () => {
  for (const file of ["07-brand-imagery.md", "08-graphic-patterns.md"]) {
    const doc = read(`docs/brand/${file}`);
    assert.match(doc, /\n## Status\n\n`proposed`\n/, file);
    assert.ok(doc.includes("examples/brand/imagery-and-patterns.html"), file);
    assert.ok(!/`approved`/.test(doc.split("## Status")[1].split("\n")[2]), file);
  }
  const patterns = read("docs/brand/08-graphic-patterns.md");
  for (const name of PATTERN_NAMES) assert.ok(patterns.includes(`\`${name}\``), `08 does not name ${name}`);
  assert.ok(patterns.includes("decided by the owner on 5 December 2026"), "08 records the decision");
  assert.ok(!/monogram|hairline grid/i.test(patterns), "08 names no pattern that was not taken");
  for (const word of ["cover", "banner", "slide", "print", "running text", "plain ground"]) assert.ok(patterns.includes(word), `08 does not name "${word}"`);
  const imagery = read("docs/brand/07-brand-imagery.md");
  for (const word of ["4:5", "9:16", "16:9", "Cover", "stock", "consent", "decided by the owner on 5 December 2026"]) assert.ok(imagery.includes(word), `07 does not name "${word}"`);
});

test("the example page shows the pattern on every ground, in every density and in every crop", () => {
  const page = read("examples/brand/imagery-and-patterns.html");
  const shown = [...page.matchAll(/data-pattern="([a-z]+)" data-ground="([a-z]+)" data-density="([a-z]+)" data-crop="([^"]+)" data-seed="(\d+)"(?: data-clear="([\d, ]+)")?/g)];
  const has = (name, ground) => shown.some((m) => m[1] === name && m[2] === ground);
  for (const name of PATTERN_NAMES) for (const ground of GROUNDS) assert.ok(has(name, ground), `${name} on ${ground} is missing`);
  for (const density of DENSITIES) assert.ok(shown.some((m) => m[3] === density), `density ${density} is missing`);
  for (const crop of CROPS) assert.ok(shown.some((m) => m[4] === crop), `crop ${crop} is missing`);
  // Every tile on the page is a valid call of the generator.
  for (const [, name, ground, density, crop, seed, clear] of shown) {
    const zones = (clear ?? "").split(" ").filter(Boolean).map((z) => z.split(",").map(Number)).map(([x, y, width, height]) => ({ x, y, width, height }));
    assert.doesNotThrow(() => patternSvg(name, { ground, density, crop, seed: Number(seed), clear: zones }));
  }
  assert.ok(page.includes('import { patternSvg } from "../../src/patterns.js"'));
  assert.ok(page.includes('data-fallback="plain"'), "the fallback is shown");
  for (const frame of ["photo-natur", "photo-blau", "own-video", "cover"]) assert.ok(page.includes(`data-frame="${frame}"`), `frame ${frame} is missing`);
});

test("the example page ships no picture and draws no mark of its own", () => {
  const page = read("examples/brand/imagery-and-patterns.html");
  const sources = [...page.matchAll(/<img[^>]* src="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(sources.length > 0);
  for (const src of sources) assert.equal(src, "../../brand/rj-lockup-white.svg");
  assert.ok(!/<svg|<path|\.jpg|\.png|\.webp|https?:\/\//.test(page), "no inline drawing, no photo, no external source");
});

test("the package exports the generators", () => {
  assert.equal(pkg.exports["./patterns.js"], "./src/patterns.js");
  assert.ok(!/^import /m.test(read("src/patterns.js")), "patterns.js has no imports");
});
