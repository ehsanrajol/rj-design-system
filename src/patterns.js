// RJ. graphic patterns (brand standard area 8, docs/brand/08-graphic-patterns.md). Status: proposed.
// Three deterministic SVG generators built from existing brand elements only: the brand period,
// the monogram letters and a hairline grid with squares. Same input, same output: no clock, no Math.random.
// No radii: the only round shape is the brand period. No imports, so the file runs in the browser and in Node.

export const PATTERN_NAMES = Object.freeze(["period", "monogram", "grid"]);

// Grounds and colours: values of tokens.json (test/brand-patterns.test.mjs compares them).
// line and soft are the border tokens; on the accent the white borders of the dark theme apply. stress colours the one stressed period.
export const PATTERN_GROUNDS = Object.freeze({
  light: Object.freeze({ ground: "#f7f7f5", line: ["#c9cbc8", 1], soft: ["#dedfdd", 1], stress: "#192bc2" }),
  dark: Object.freeze({ ground: "#0a0d16", line: ["#ffffff", 0.18], soft: ["#ffffff", 0.1], stress: "#8c99ff" }),
  accent: Object.freeze({ ground: "#192bc2", line: ["#ffffff", 0.18], soft: ["#ffffff", 0.1], stress: "#ffffff" }),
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
// Share of the squares that carry a soft fill in the grid pattern.
const SQUARE_SHARE = 0.06;

// Monogram: path data of brand/rj-icon.svg (512 grid), copied, never redrawn. The test compares both strings with the file.
export const MONOGRAM_LETTERS = "M189.3 155.1L121.8 155.1L121.8 356L162.9 356L162.9 283.1L180.6 283.1L227.7 356L276.2 356L222.0 278.2Q226.0 276.8 229.7 275.1L229.7 275.1Q246.4 267.0 255.3 252.5Q264.2 238.0 264.2 219.1L264.2 219.1Q264.2 199.9 255.3 185.5Q246.4 171.2 229.7 163.1Q213.1 155.1 189.3 155.1L189.3 155.1ZM186.7 250.4L162.9 250.4L162.9 190.1L186.7 190.1Q197.6 190.1 205.5 193.7Q213.4 197.3 217.7 204.0Q222.0 210.8 222.0 220.2Q222.0 229.7 217.7 236.5Q213.4 243.2 205.5 246.8Q197.6 250.4 186.7 250.4L186.7 250.4ZM257.9 377.8L257.9 377.8L235.8 407.4Q240.3 410.8 247.7 414.3Q255.0 417.7 264.3 420.3Q273.6 422.9 283.7 422.9L283.7 422.9Q296.0 422.9 306.8 420.0Q317.5 417.1 325.7 411.0Q333.9 404.8 338.4 395.2Q342.8 385.6 342.8 372.1L342.8 372.1L342.8 155.1L299.8 155.1L299.8 363.5Q299.8 376.7 293.6 382.1Q287.4 387.6 280.8 387.6L280.8 387.6Q273.9 387.6 267.9 384.8Q261.9 382.1 257.9 377.8Z ";
export const MONOGRAM_PERIOD = "M393.5,314 h0 a18.5,18.5 0 0 1 18.5,18.5 v0 a18.5,18.5 0 0 1 -18.5,18.5 h0 a18.5,18.5 0 0 1 -18.5,-18.5 v0 a18.5,18.5 0 0 1 18.5,-18.5";
// Box of the monogram in the icon: left edge of the R to the right edge of the period, cap line to the foot of the J.
const MONOGRAM_BOX = { x: 121.8, y: 155.1, w: 290.2, h: 267.8 };

const failure = (msg) => new TypeError(`RJ Pattern: ${msg}`);
const n = (v) => String(Math.round(v * 100) / 100);
const paint = ([colour, opacity]) => `fill="${colour}"${opacity < 1 ? ` fill-opacity="${opacity}"` : ""}`;
const ink = ([colour, opacity]) => `stroke="${colour}"${opacity < 1 ? ` stroke-opacity="${opacity}"` : ""}`;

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
    out += `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${colours.stress}"/>`;
  }
  return out;
}

function monogram(o, colours, cell, id) {
  // One monogram takes two cells in width; every second row is shifted by one cell.
  const tile = cell * 2, rowHeight = cell * 1.5, scale = (tile * 0.52) / MONOGRAM_BOX.w;
  const cols = Math.ceil(o.width / tile) + 1, rows = Math.ceil(o.height / rowHeight);
  const x0 = (o.width - Math.ceil(o.width / tile) * tile) / 2, y0 = (o.height - rows * rowHeight) / 2;
  const padX = (tile - MONOGRAM_BOX.w * scale) / 2, padY = (rowHeight - MONOGRAM_BOX.h * scale) / 2;
  const place = (col, row) => [x0 + col * tile - (row % 2 ? tile / 2 : 0) + padX, y0 + row * rowHeight + padY];
  const at = ([x, y]) => `transform="translate(${n(x)} ${n(y)}) scale(${n(scale * 1000) / 1000}) translate(${-MONOGRAM_BOX.x} ${-MONOGRAM_BOX.y})"`;
  let out = `<defs><path id="${id}-l" d="${MONOGRAM_LETTERS}"/><path id="${id}-p" d="${MONOGRAM_PERIOD}"/></defs>`;
  // Whole monograms only, a quarter cell away from every edge.
  const inner = [], inset = cell / 4;
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++) {
      const [x, y] = place(col, row);
      const x2 = x + MONOGRAM_BOX.w * scale, y2 = y + MONOGRAM_BOX.h * scale;
      const free = !o.clear.some((zone) => overlaps(zone, x - inset, y - inset, x2 + inset, y2 + inset));
      if (free && x >= inset && x2 <= o.width - inset && y >= inset && y2 <= o.height - inset) inner.push([col, row]);
    }
  const pick = o.seed && inner.length ? inner[Math.floor(random(o.seed, o.name)() * inner.length)] : null;
  out += `<g ${paint(colours.line)}>`;
  for (const [col, row] of inner) {
    const t = at(place(col, row));
    const hit = pick && pick[0] === col && pick[1] === row;
    out += `<use href="#${id}-l" ${t}/>${hit ? "" : `<use href="#${id}-p" ${t}/>`}`;
  }
  out += "</g>";
  if (pick) out += `<use href="#${id}-p" ${at(place(pick[0], pick[1]))} fill="${colours.stress}"/>`;
  return out;
}

function grid(o, colours, cell, id) {
  const g = lattice(o.width, o.height, cell);
  let out = `<defs><pattern id="${id}" x="${n(g.x)}" y="${n(g.y)}" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse"><path d="M${cell} 0H0V${cell}" fill="none" ${ink(colours.line)} stroke-width="2" vector-effect="non-scaling-stroke"/></pattern></defs>`;
  const zones = o.clear.map((zone) => snapped(zone, g, cell));
  const taken = (col, row) => zones.some((z) => overlaps(z, g.x + col * cell, g.y + row * cell, g.x + (col + 1) * cell, g.y + (row + 1) * cell));
  const next = random(o.seed, o.name);
  const hit = o.seed ? stressed(next, g.cols, g.rows, taken) : null;
  if (o.seed) {
    out += `<g ${paint(colours.soft)}>`;
    for (let row = 0; row < g.rows; row++)
      for (let col = 0; col < g.cols; col++) {
        const filled = next() < SQUARE_SHARE;
        if (filled && !taken(col, row) && !(hit && col === hit[0] && row === hit[1])) out += `<rect x="${n(g.x + col * cell)}" y="${n(g.y + row * cell)}" width="${cell}" height="${cell}"/>`;
      }
    out += "</g>";
  }
  out += `<rect width="${o.width}" height="${o.height}" fill="url(#${id})"/>`;
  // A clear zone is a whole block of cells: plain ground with a closed hairline around it.
  for (const z of zones) out += `<rect x="${n(z.x)}" y="${n(z.y)}" width="${n(z.x2 - z.x)}" height="${n(z.y2 - z.y)}" fill="${colours.ground}"/><path d="M${n(z.x)} ${n(z.y)}H${n(z.x2)}V${n(z.y2)}H${n(z.x)}Z" fill="none" ${ink(colours.line)} stroke-width="2" vector-effect="non-scaling-stroke"/>`;
  if (hit) out += `<circle cx="${n(g.x + (hit[0] + 0.5) * cell)}" cy="${n(g.y + (hit[1] + 0.5) * cell)}" r="${n(cell * PERIOD_RADIUS * 2)}" fill="${colours.stress}"/>`;
  return out;
}

const DRAW = { period, monogram, grid };

// Returns the pattern as an SVG string. Options: ground (light, dark, accent), density (low, medium, high),
// crop ("4:5", "1:1", "9:16", "cover" or { width, height }), seed (0 to 9999; 0 draws no stressed period and no squares)
// and clear (up to four zones { x, y, width, height } that stay plain ground, for type and the lockup).
export function patternSvg(name, options) {
  const o = patternOptions(name, options);
  const colours = PATTERN_GROUNDS[o.ground], cell = PATTERN_DENSITIES[o.density];
  const id = `rj-pattern-${o.name}-${o.ground}-${o.density}-${o.width}x${o.height}-${o.seed}${o.clear.map((z) => `-${z.x}.${z.y}.${z.x2}.${z.y2}`).join("")}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${o.width} ${o.height}" width="${o.width}" height="${o.height}" aria-hidden="true" focusable="false">` +
    `<rect width="${o.width}" height="${o.height}" fill="${colours.ground}"/>${DRAW[o.name](o, colours, cell, id)}</svg>`;
}
