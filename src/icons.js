// RJ. Icon-Satz (ab 1.6.0). Eine Quelle für EOS, Studio, Style, Learning und ehsanrajol.com.
// Raster 24 × 24, Strich 1.5, currentColor, eckig: Enden square, Ecken miter, keine Radien, keine Füllung.
// Einzige runde Form ist der Markenpunkt (Scheibe, Durchmesser 3). Regeln und Zuordnung: docs/icons.md.
// Ohne Import: auch app-shell.js nutzt diese Datei, und Apps können sie einzeln ausliefern.

const SVG_NS = "http://www.w3.org/2000/svg";
const n = (v) => String(Math.round(v * 1000) / 1000).replace(/^(-?)0\./, "$1.");
// Der Markenpunkt: Kreis mit r 0.75 plus Strich 1.5 ergibt eine volle Scheibe mit Durchmesser 3.
const dot = (x, y) => `M${n(x - 0.75)} ${n(y)}a.75.75 0 1 0 1.5 0a.75.75 0 1 0-1.5 0zM${n(x - 0.4)} ${n(y)}h.8`;
// Voller Kreis um (cx, cy) mit Radius r.
const ring = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0z`;

export const ICONS = Object.freeze({
  // Navigation
  home: "M3.5 11.5L12 4l8.5 7.5M6 9.5V20h12V9.5",
  board: "M4 4h4v16H4zM10 4h4v9h-4zM16 4h4v13h-4z",
  idea: `M9.5 15a6 6 0 1 1 5 0v3h-5zM10.5 21h3`,
  search: `${ring(10.5, 10.5, 6)}M15 15l5.5 5.5`,
  calendar: "M4 6h16v14H4zM4 10.5h16M8 3.5v4M16 3.5v4",
  clock: `${ring(12, 12, 8.5)}M12 7v5l3.5 2`,
  chart: "M4 20h16M7 20v-6M12 20V5M17 20v-9",
  trend: "M4 17l5-5 4 3 7-8M15 7h5v5",
  target: `${ring(12, 12, 8.5)}${ring(12, 12, 4.5)}${dot(12, 12)}`,
  settings: "M4 7h9M17 7h3M13 5h4v4h-4zM4 17h3M11 17h9M7 15h4v4H7z",
  user: `${ring(12, 8, 3.5)}M5 20v-3l3-3h8l3 3v3`,
  "sign-out": "M10 4H5v16h5M15 8l4 4-4 4M9.5 12H19",
  more: `${dot(5, 12)}${dot(12, 12)}${dot(19, 12)}`,
  menu: "M4 6.5h16M4 12h16M4 17.5h16",
  apps: "M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z",
  // Inhalte
  text: "M4 6h16M4 10.5h16M4 15h16M4 19.5h9",
  card: "M3.5 4.5h17v15h-17zM7 10h10M7 14h6",
  file: "M6 3.5h8l4 4v13H6zM14 3.5v4h4",
  image: `M4 5h16v14H4zM5 15.5l4-4 4 4 3-3 3 3${dot(15.5, 9)}`,
  layers: "M12 4l8.5 4-8.5 4-8.5-4zM3.5 12l8.5 4 8.5-4M3.5 16l8.5 4 8.5-4",
  video: "M3.5 6.5h12v11h-12zM15.5 10.5l5-3v9l-5-3",
  motion: "M3.5 4.5h17v15h-17zM10 9v6l5-3z",
  clip: "M6.5 2.5h11v19h-11zM10.5 9v6l4-3z",
  carousel: "M8 3.5h12.5v14H8zM4.5 7v13.5H17",
  camera: `M3.5 7h4l1.5-2.5h6L16.5 7h4v12.5h-17z${ring(12, 13, 3.5)}`,
  play: "M7 5l12 7-12 7z",
  pause: "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z",
  mic: "M9.5 3.5h5v10h-5zM6.5 11v5.5h11V11M12 16.5v4M9 20.5h6",
  captions: "M3.5 5.5h17v13h-17zM7 11h4M13.5 11H17M7 14.5h6.5",
  scissors: `${ring(6, 6.5, 2.5)}${ring(6, 17.5, 2.5)}M8 8.5L20 19M8 15.5L20 5`,
  book: "M12 6.5L10.5 5H4v14h6.5l1.5 1.5 1.5-1.5H20V5h-6.5zM12 6.5v14",
  message: "M4 4.5h16v12h-8.5l-4 4v-4H4z",
  hash: "M9.5 4l-2 16M16.5 4l-2 16M4.5 9h16M3.5 15h16",
  tag: `M3.5 3.5H12l8.5 8.5-8.5 8.5L3.5 12z${dot(8, 8)}`,
  bookmark: "M6 3.5h12v17l-6-4.5-6 4.5z",
  star: "M12 3l2.6 5.9 6.4.6-4.8 4.3 1.4 6.3L12 16.8l-5.6 3.3 1.4-6.3L3 9.5l6.4-.6z",
  sparkle: "M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z",
  bell: "M12 3.5v2M7 17v-6l2.5-5h5l2.5 5v6M4.5 17h15M10.5 20.5h3",
  folder: "M3.5 5h6l2 2.5h9v12h-17z",
  archive: "M3.5 4.5h17v4h-17zM5 8.5v11h14v-11M10 12.5h4",
  inbox: "M3.5 13.5V5h17v8.5M3.5 13.5h5l1.5 2.5h4l1.5-2.5h5v6h-17z",
  tasks: "M4 4h16v16H4zM8 12l3 3 5-6",
  // Aktionen
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  close: "M6 6l12 12M18 6L6 18",
  check: "M5 12.5l4.5 4.5L19 7.5",
  edit: "M4 20l1-4.5L16.5 4 20 7.5 8.5 19zM14 6.5l3.5 3.5",
  trash: "M4 6.5h16M9 6.5V4h6v2.5M6 6.5l1 14h10l1-14M10 10.5v6M14 10.5v6",
  copy: "M9 9h11v11H9zM15 9V4H4v11h5",
  download: "M12 4v11M7.5 10.5L12 15l4.5-4.5M4 20h16",
  upload: "M12 15V4M7.5 8.5L12 4l4.5 4.5M4 20h16",
  external: "M10 5H5v14h14v-5M14 4.5h5.5V10M19 5l-8 8",
  link: "M9.5 14.5l5-5M10.5 7.5l3-3 6 6-3 3M13.5 16.5l-3 3-6-6 3-3",
  refresh: "M5 11V6h12M14 3l3 3-3 3M19 13v5H7M10 21l-3-3 3-3",
  undo: "M8.5 5.5l-4 4 4 4M5 9.5h14v9H9",
  reply: "M9.5 6.5l-5 5 5 5M4.5 11.5h10.5l4.5 4.5v3.5",
  send: "M4 4l17 8-17 8 3-8zM7 12h8",
  filter: "M4 5h16l-6 7.5V19l-4 1.5v-8z",
  sort: "M7 4v16M3.5 16.5L7 20l3.5-3.5M17 20V4M13.5 7.5L17 4l3.5 3.5",
  eye: `M2.5 12L12 5.5l9.5 6.5-9.5 6.5z${ring(12, 12, 2.5)}`,
  "eye-off": `M2.5 12L12 5.5l9.5 6.5-9.5 6.5z${ring(12, 12, 2.5)}M4.5 4.5l15 15`,
  lock: `M5.5 10.5h13v10h-13zM8.5 10.5v-6h7v6${dot(12, 15.5)}`,
  // Richtung
  "arrow-right": "M4 12h15M13.5 6.5L19 12l-5.5 5.5",
  "arrow-left": "M20 12H5M10.5 6.5L5 12l5.5 5.5",
  "arrow-up": "M12 20V5M6.5 10.5L12 5l5.5 5.5",
  "arrow-down": "M12 4v15M6.5 13.5L12 19l5.5-5.5",
  "arrow-up-right": "M6.5 17.5l11-11M8.5 6.5h9v9",
  "chevron-down": "M6 9.5l6 6 6-6",
  "chevron-up": "M6 14.5l6-6 6 6",
  "chevron-left": "M14.5 6l-6 6 6 6",
  "chevron-right": "M9.5 6l6 6-6 6",
  // Status
  info: `${ring(12, 12, 8.5)}M12 11v5.5${dot(12, 7.5)}`,
  alert: `M12 4l9 16H3zM12 9.5v4${dot(12, 16.5)}`,
  help: `${ring(12, 12, 8.5)}M9.5 9V7h5v2.5L12 11.5V13${dot(12, 16.25)}`,
  // Kontakt und Umgebung
  mail: "M3.5 5.5h17v13h-17zM3.5 6l8.5 7 8.5-7",
  globe: `${ring(12, 12, 8.5)}M3.5 12h17M12 4.25a9.5 9.5 0 0 0 0 15.5a9.5 9.5 0 0 0 0-15.5z`,
  sun: `${ring(12, 12, 3.5)}M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.5 1.5M16.9 16.9l1.5 1.5M5.6 18.4l1.5-1.5M16.9 7.1l1.5-1.5`,
  moon: "M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z",
  code: "M8.5 7l-5 5 5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15",
  rss: `${dot(5.5, 18.5)}M4.5 11.5a8 8 0 0 1 8 8M4.5 5a14.5 14.5 0 0 1 14.5 14.5`,
  linkedin: `M4 4h16v16H4zM8 11v5.5M11.5 16.5V11H16v5.5${dot(8, 7.75)}`,
  instagram: `M4 4h16v16H4z${ring(12, 12, 3.5)}${dot(16.75, 7.25)}`,
});

export const ICON_NAMES = Object.freeze(Object.keys(ICONS));

// Feste Darstellung: jede App zeichnet Icons mit genau diesen Attributen (auch der String-Weg unten).
export const ICON_ATTRS = Object.freeze({
  viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.5",
  "stroke-linecap": "square", "stroke-linejoin": "miter", "aria-hidden": "true", focusable: "false",
});

export const isIcon = (name) => typeof name === "string" && Object.hasOwn(ICONS, name);

const fail = (msg) => new TypeError(`RJ Icon: ${msg}`);
const unknown = (name) => fail(`unbekanntes Icon "${name}" (${ICON_NAMES.join(", ")})`);
const sizeOf = (options) => {
  const size = options.size === undefined ? 20 : options.size;
  if (!Number.isFinite(size) || size <= 0) throw fail("options.size muss eine positive Zahl sein");
  return size;
};

// DOM: <svg class="rj-icon" …><path d="…"/></svg>. Dekorativ (aria-hidden); den Namen trägt der Text oder das aria-label daneben.
export function createIcon(name, options = {}) {
  if (!isIcon(name)) throw unknown(name);
  const size = sizeOf(options);
  const doc = options.document || globalThis.document;
  if (!doc) throw fail("kein document verfügbar (options.document angeben)");
  const svg = doc.createElementNS(SVG_NS, "svg");
  const attrs = { class: options.className ? `rj-icon ${options.className}` : "rj-icon", ...ICON_ATTRS, width: String(size), height: String(size) };
  for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, v);
  const path = doc.createElementNS(SVG_NS, "path");
  path.setAttribute("d", ICONS[name]);
  svg.append(path);
  return svg;
}

// String: dieselbe Grafik für Template-Strings und statische Seiten (Server, Build-Skripte, innerHTML).
export function iconSvg(name, options = {}) {
  if (!isIcon(name)) throw unknown(name);
  const size = sizeOf(options);
  const cls = options.className ? `rj-icon ${options.className}` : "rj-icon";
  const attrs = Object.entries({ ...ICON_ATTRS, width: String(size), height: String(size) }).map(([k, v]) => `${k}="${v}"`).join(" ");
  return `<svg class="${cls}" ${attrs}><path d="${ICONS[name]}"/></svg>`;
}
