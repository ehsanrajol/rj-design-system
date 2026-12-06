// RJ. graphic patterns (brand standard area 8, docs/brand/08-graphic-patterns.md). Status: proposed.
// One deterministic SVG generator built from an existing brand element only: the brand period on a square grid.
// Chosen by the owner on 5 December 2026. Same input, same output: no clock, no Math.random.
// No radii: the only round shape is the brand period. No imports, so the file runs in the browser and in Node.

export const PATTERN_NAMES = Object.freeze(["period"]);

// Grounds and colours: values of tokens.json (test/brand-patterns.test.mjs compares them).
// line is the strong border token; on the accent the white border of the dark theme applies. stress colours the one stressed period.
export const PATTERN_GROUNDS = Object.freeze({
  light: Object.freeze({ ground: "#f7f7f5", line: ["#c9cbc8", 1], stress: "#192bc2" }),
  dark: Object.freeze({ ground: "#0a0d16", line: ["#ffffff", 0.18], stress: "#8c99ff" }),
  accent: Object.freeze({ ground: "#192bc2", line: ["#ffffff", 0.18], stress: "#ffffff" }),
});

// Edge of one grid cell in units of the crop.
export const PATTERN_DENSITIES = Object.freeze({ low: 120, medium: 80, high: 48 });

// Named crops in px: the content formats and the cover of content-studio (studio/public/content-system.js: SIZES, COVER).
export const PATTERN_CROPS = Object.freeze({
  "4:5": Object.freeze([1080, 1350]),
  "1:1": Object.freeze([1080, 1080]),
  "9:16": Object.freeze([1080, 1920]),
  cover: Object.freeze([2000, 667]),
});

export const PATTERN_LIMITS = Object.freeze({ minEdge: 48, maxEdge: 8000, maxSeed: 9999, maxClear: 4 });

// Radius of the brand period as a share of the cell: half of ICON.dot (0.13 of the type size) in content-studio.
const PERIOD_RADIUS = 0.065;
// The stressed period is exactly twice the diameter of a grey period and sits on a grid point (owner, 06.12.2026).
const STRESS_SCALE = 2;

const failure = (msg) => new TypeError(`RJ Pattern: ${msg}`);
const n = (v) => String(Math.round(v * 100) / 100);
const paint = ([colour, opacity]) => `fill="${colour}"${opacity < 1 ? ` fill-opacity="${opacity}"` : ""}`;

// Small seeded generator (mulberry32). The seed and the pattern name give the same numbers on every machine.
function random(seed, name) {
  let a = (seed * 2654435761 + [...name].reduce((sum, c) => sum * 31 + c.charCodeAt(0), 7)) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Checks the options and returns the resolved values. Throws a TypeError that names the option.
export function patternOptions(name, options = {}) {
  if (!PATTERN_NAMES.includes(name)) throw failure(`name must be one of ${PATTERN_NAMES.join(", ")}`);
  if (options === null || typeof options !== "object" || Array.isArray(options)) throw failure("options must be an object");
  const known = ["ground", "density", "crop", "seed", "clear"];
  const unknown = Object.keys(options).filter((key) => !known.includes(key));
  if (unknown.length) throw failure(`unknown option ${unknown.join(", ")}`);
  const { ground = "light", density = "medium", crop = "4:5", seed = 1, clear = [] } = options;
  if (!Object.hasOwn(PATTERN_GROUNDS, ground)) throw failure(`options.ground must be one of ${Object.keys(PATTERN_GROUNDS).join(", ")}`);
  if (!Object.hasOwn(PATTERN_DENSITIES, density)) throw failure(`options.density must be one of ${Object.keys(PATTERN_DENSITIES).join(", ")}`);
  let size;
  if (typeof crop === "string") {
    if (!Object.hasOwn(PATTERN_CROPS, crop)) throw failure(`options.crop must be one of ${Object.keys(PATTERN_CROPS).join(", ")} or { width, height }`);
    size = PATTERN_CROPS[crop];
  } else {
    const edges = crop && typeof crop === "object" ? [crop.width, crop.height] : [];
    const { minEdge, maxEdge } = PATTERN_LIMITS;
    if (edges.length !== 2 || edges.some((edge) => !Number.isInteger(edge) || edge < minEdge || edge > maxEdge))
      throw failure(`options.crop width and height must be whole numbers from ${minEdge} to ${maxEdge}`);
    size = edges;
  }
  if (!Number.isInteger(seed) || seed < 0 || seed > PATTERN_LIMITS.maxSeed) throw failure(`options.seed must be a whole number from 0 to ${PATTERN_LIMITS.maxSeed}`);
  if (!Array.isArray(clear) || clear.length > PATTERN_LIMITS.maxClear) throw failure(`options.clear must be a list of at most ${PATTERN_LIMITS.maxClear} zones { x, y, width, height }`);
  const zones = clear.map((zone, i) => {
    const v = zone && typeof zone === "object" ? [zone.x, zone.y, zone.width, zone.height] : [];
    const inside = v.length === 4 && v.every((value) => Number.isInteger(value) && value >= 0) && v[2] > 0 && v[3] > 0 && v[0] + v[2] <= size[0] && v[1] + v[3] <= size[1];
    if (!inside) throw failure(`options.clear[${i}] must be { x, y, width, height } in whole numbers inside the crop`);
    return { x: v[0], y: v[1], x2: v[0] + v[2], y2: v[1] + v[3] };
  });
  return { name, ground, density, width: size[0], height: size[1], seed, clear: zones };
}

// A clear zone grows outwards to whole cells, so the pattern never ends in a cut mark.
function snapped(zone, g, cell) {
  const down = (v, origin) => origin + Math.floor((v - origin) / cell) * cell, up = (v, origin) => origin + Math.ceil((v - origin) / cell) * cell;
  return { x: down(zone.x, g.x), y: down(zone.y, g.y), x2: up(zone.x2, g.x), y2: up(zone.y2, g.y) };
}
const overlaps = (zone, x, y, x2, y2) => x < zone.x2 && x2 > zone.x && y < zone.y2 && y2 > zone.y;

// Columns, rows and the offset that centres the grid in the crop, so both edges cut the pattern the same way.
function lattice(width, height, cell) {
  const cols = Math.ceil(width / cell), rows = Math.ceil(height / cell);
  return { cols, rows, x: (width - cols * cell) / 2, y: (height - rows * cell) / 2 };
}

// The one stressed cell: never in the outer ring when the crop has room for that, and never in a clear zone.
// Returns null when 40 draws find no free cell.
function stressed(next, cols, rows, taken) {
  const pick = (count) => (count > 4 ? 1 + Math.floor(next() * (count - 2)) : Math.floor(next() * count));
  for (let i = 0; i < 40; i++) {
    const cell = [pick(cols), pick(rows)];
    if (!taken(cell[0], cell[1])) return cell;
  }
  return null;
}

function period(o, colours, cell, id) {
  const g = lattice(o.width, o.height, cell), r = cell * PERIOD_RADIUS;
  let out = `<defs><pattern id="${id}" x="${n(g.x)}" y="${n(g.y)}" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse"><circle cx="${n(cell / 2)}" cy="${n(cell / 2)}" r="${n(r)}" ${paint(colours.line)}/></pattern></defs>`;
  out += `<rect width="${o.width}" height="${o.height}" fill="url(#${id})"/>`;
  const zones = o.clear.map((zone) => snapped(zone, g, cell));
  for (const z of zones) out += `<rect x="${n(z.x)}" y="${n(z.y)}" width="${n(z.x2 - z.x)}" height="${n(z.y2 - z.y)}" fill="${colours.ground}"/>`;
  const taken = (col, row) => zones.some((z) => overlaps(z, g.x + col * cell, g.y + row * cell, g.x + (col + 1) * cell, g.y + (row + 1) * cell));
  const hit = o.seed ? stressed(random(o.seed, o.name), g.cols, g.rows, taken) : null;
  if (hit) {
    const [col, row] = hit;
    const cx = g.x + (col + 0.5) * cell, cy = g.y + (row + 0.5) * cell;
    out += `<rect x="${n(cx - cell / 2)}" y="${n(cy - cell / 2)}" width="${cell}" height="${cell}" fill="${colours.ground}"/>`;
    out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r * STRESS_SCALE)}" fill="${colours.stress}"/>`;
  }
  return out;
}

// Returns the pattern as an SVG string. Options: ground (light, dark, accent), density (low, medium, high),
// crop ("4:5", "1:1", "9:16", "cover" or { width, height }), seed (0 to 9999; 0 draws no stressed period)
// and clear (up to four zones { x, y, width, height } that stay plain ground, for type and the lockup).
export function patternSvg(name, options) {
  const o = patternOptions(name, options);
  const colours = PATTERN_GROUNDS[o.ground], cell = PATTERN_DENSITIES[o.density];
  const id = `rj-pattern-${o.name}-${o.ground}-${o.density}-${o.width}x${o.height}-${o.seed}${o.clear.map((z) => `-${z.x}.${z.y}.${z.x2}.${z.y2}`).join("")}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.width} ${o.height}" width="${o.width}" height="${o.height}" aria-hidden="true" focusable="false">` +
    `<rect width="${o.width}" height="${o.height}" fill="${colours.ground}"/>${period(o, colours, cell, id)}</svg>`;
}
