// Brand standard applications (EHS-2399): areas 9 and 10 and the social example page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { germanLines } from "./german-lines.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const AREA_FILES = ["docs/brand/09-social-media-creatives.md", "docs/brand/10-social-media-page-banners.md"];

// Text of one "## heading" section, without the heading line.
function section(text, heading) {
  const start = text.indexOf(`\n## ${heading}\n`);
  if (start < 0) return "";
  const rest = text.slice(start + heading.length + 5);
  const end = rest.search(/^## /m);
  return (end < 0 ? rest : rest.slice(0, end)).trim();
}

// Problems of an area file beyond the template test: a Fallback section and a release for `approved`.
function applicationProblems(name, text) {
  const problems = [];
  if (!section(text, "Fallback")) problems.push(`${name}: Fallback section is missing`);
  const status = section(text, "Status");
  // Entscheidung von EOS: a release is a dated owner line under Status ("Approved by the owner on 01.01.2027").
  if (/^`approved`/.test(status) && !/Approved by the owner on \d{2}\.\d{2}\.\d{4}/.test(status)) problems.push(`${name}: status approved without a release`);
  return problems;
}

test("area 9 links content-system.js and copies no measures", () => {
  const doc = read(AREA_FILES[0]);
  assert.ok(doc.includes("studio/public/content-system.js"));
  assert.ok(!/\b(margin|headline|sub text|note|counter)\b[^\n]*\b\d+ px/i.test(doc), "no margin or headline value in px");
  assert.ok(!/\|[^\n]*\b\d+ px/.test(doc), "no table of measures");
});

test("the banner size is one parameter and every ground renders", () => {
  const page = read("examples/brand/social.html");
  assert.equal(page.match(/1584/g).length, 1);
  assert.equal(page.match(/396/g).length, 1);
  assert.ok(page.includes("--banner-w: 1584; --banner-h: 396"));
  for (const ground of ["light", "dark", "accent", "photo"]) assert.ok(page.includes(`<div class="frame banner" data-ground="${ground}">`), ground);
  assert.ok(read("docs/brand/10-social-media-page-banners.md").includes("1584 × 396"));
});

test("areas 9 and 10 are approved by the owner with a fallback, and the page is linked", () => {
  for (const file of AREA_FILES) {
    const text = read(file);
    assert.deepEqual(applicationProblems(file, text), []);
    assert.ok(/\n## Status\n\n`approved`\n\nApproved by the owner on 06\.12\.2026/.test(text), file);
  }
  assert.ok(read("docs/brand/README.md").includes("examples/brand/social.html"));
  assert.ok(read("docs/quality-bar.md").includes("examples/brand/social.html"));
});

test("a missing fallback and an approval without release are reported", () => {
  const [name] = AREA_FILES;
  const text = read(name);
  assert.deepEqual(applicationProblems(name, text.replace("\n## Fallback\n", "\n")), [`${name}: Fallback section is missing`]);
  const approved = text.replace(/(\n## Status\n\n)`approved`\n\nApproved by the owner on [^\n]*/, "$1`approved`");
  assert.deepEqual(applicationProblems(name, approved), [`${name}: status approved without a release`]);
  assert.deepEqual(applicationProblems(name, approved.replace("`approved`", "`approved`\n\nApproved by the owner on 01.01.2027.")), []);
});

// Print applications (EHS-2400): areas 12 to 15 and their example pages.
const PRINT_FILES = ["docs/brand/12-business-card.md", "docs/brand/13-brand-billboard.md", "docs/brand/14-brand-merch.md", "docs/brand/15-conference-display.md"];
const PRINT_PAGES = ["examples/brand/business-card.html", "examples/brand/billboard.html", "examples/brand/merch.html", "examples/brand/conference.html"];
const MAX_WORDS = 7;

// Problems of the business card: size, bleed, safety zone and the three variants, in the doc and on the page.
function cardProblems(doc, page) {
  const problems = [];
  for (const [label, text] of [["doc", doc], ["page", page]]) {
    if (!/85 × 55 mm/.test(text)) problems.push(`${label}: size 85 × 55 mm is missing`);
    if (!/3 mm bleed|bleed:? 3 mm/i.test(text)) problems.push(`${label}: bleed 3 mm is missing`);
    if (!/safety zone/i.test(text)) problems.push(`${label}: safety zone is missing`);
  }
  for (const variant of ["light", "dark", "accent"]) {
    if (!page.includes(`data-variant="${variant}" data-side="front"`) || !page.includes(`data-variant="${variant}" data-side="back"`)) problems.push(`page: variant ${variant} is missing`);
  }
  return problems;
}

// Messages of the billboard page that are over the word limit.
function longMessages(page) {
  return [...page.matchAll(/<p class="message">([^<]*)<\/p>/g)].map((m) => m[1]).filter((text) => text.trim().split(/\s+/).length > MAX_WORDS);
}

test("Visitenkarte: doc and page hold 85 × 55 mm, 3 mm bleed, safety zone and the three variants; a missing bleed is reported", () => {
  const doc = read(PRINT_FILES[0]);
  const page = read(PRINT_PAGES[0]);
  assert.deepEqual(cardProblems(doc, page), []);
  const noBleed = (text) => text.replaceAll("3 mm", "x");
  assert.deepEqual(cardProblems(noBleed(doc), page), ["doc: bleed 3 mm is missing"]);
  assert.deepEqual(cardProblems(doc, noBleed(page)), ["page: bleed 3 mm is missing"]);
});

test("Billboard-Lesbarkeit: the doc names the word limit and the type height, the page keeps the limit, a long message is rejected", () => {
  const doc = read(PRINT_FILES[1]);
  const page = read(PRINT_PAGES[1]);
  assert.ok(doc.includes(`at most ${MAX_WORDS} words`));
  assert.ok(/at least 12 % of the billboard height/.test(doc));
  assert.ok((page.match(/<p class="message">/g) ?? []).length >= 1);
  assert.deepEqual(longMessages(page), []);
  const long = page.replace("One message, seen at a glance.", "One message that has far too many words for a billboard");
  assert.ok(longMessages(long).length >= 1);
});

test("Merch und Konferenz: each template names placement, size, allowed colours or 16:9, and a fallback; print colours are the decided values", () => {
  const merch = read(PRINT_PAGES[2]);
  for (const good of ["tote-bag", "t-shirt", "sticker"]) {
    const block = merch.slice(merch.indexOf(`id="${good}"`)).split("</dl>")[0];
    for (const label of ["Placement", "Size", "Colours", "Fallback"]) assert.ok(block.includes(`<dt>${label}</dt>`), `${good}: ${label}`);
  }
  const merchDoc = read(PRINT_FILES[2]);
  for (const word of ["Placement", "Size", "Allowed colours", "Fallback"]) assert.ok(merchDoc.includes(word), word);
  const conf = read(PRINT_PAGES[3]);
  for (const template of ["title", "section", "roll-up", "stage"]) assert.ok(conf.includes(`data-template="${template}"`), template);
  assert.equal((conf.match(/data-format="16:9"/g) ?? []).length, 3);
  assert.ok(/16:9/.test(read(PRINT_FILES[3])));
  for (const file of [...PRINT_FILES, ...PRINT_PAGES]) {
    const text = read(file);
    assert.ok(/fallback/i.test(text), `${file}: fallback`);
    for (const line of text.split("\n")) {
      if (/CMYK|Pantone/i.test(line)) assert.ok(/Pantone 2736 C, CMYK 87\/78\/0\/24/.test(line), `${file}: print colour differs from area 6: ${line.trim()}`);
    }
  }
});

test("Reihenfolge: the owner's order of realisation (06.12.2026) stands in the README and in areas 12 to 15", () => {
  assert.ok(/order of realisation of areas 12 to 15 was decided by the owner on 06\.12\.2026: business card, then slides, then merch, then billboard/i.test(read("docs/brand/README.md")));
  for (const file of PRINT_FILES) assert.ok(/business card, then slides, then merch, then billboard/.test(read(file)), file);
});

test("areas 12 to 15 are approved by the owner with a fallback, and the pages are linked", () => {
  for (const file of PRINT_FILES) {
    const text = read(file);
    assert.deepEqual(applicationProblems(file, text), []);
    assert.ok(/\n## Status\n\n`approved`\n\nApproved by the owner on 06\.12\.2026/.test(text), file);
  }
  for (const page of PRINT_PAGES) {
    assert.ok(read("docs/brand/README.md").includes(page), page);
    assert.ok(read("docs/quality-bar.md").includes(page), page);
  }
});

// Mockups (EHS-2401): area 11 and its page with one scene per area 9, 10 and 12 to 15.
const MOCKUP_PAGE = "examples/brand/mockups.html";
const MOCKUP_DOC = "docs/brand/11-brand-mockups.md";
const SCENE_AREAS = [9, 10, 12, 13, 14, 15];

// Areas without a scene on the page; each one is named once.
function missingScenes(page) {
  return SCENE_AREAS.filter((area) => !page.includes(`<figure class="scene" data-area="${area}">`)).map((area) => `scene for area ${area} is missing`);
}

test("Mockups: the page references every template page, holds a scene per area and uses only HTML and SVG", () => {
  const page = read(MOCKUP_PAGE);
  for (const template of ["social.html", ...PRINT_PAGES.map((p) => p.split("/").pop())]) assert.ok(page.includes(`src="${template}#`), template);
  assert.deepEqual(missingScenes(page), []);
  assert.ok(!/(?:src|href|url\()\s*=?\s*["']?(?:https?:)?\/\//i.test(page), "no external URL");
  assert.ok(!/\.(png|jpe?g|gif|webp|avif|bmp)\b/i.test(page), "no raster image");
  assert.ok(!/<img\b/i.test(page), "no img element");
  assert.ok(!/<script\b/i.test(page), "no script");
});

test("Mockups: a missing scene reports exactly its area", () => {
  const page = read(MOCKUP_PAGE);
  for (const area of SCENE_AREAS) {
    assert.deepEqual(missingScenes(page.replace(`<figure class="scene" data-area="${area}">`, '<figure class="scene">')), [`scene for area ${area} is missing`]);
  }
});

test("Doku 11 nennt keine bezahlten Quellen und keine KI-Renders als Regel (Don't-Liste).", () => {
  const doc = read(MOCKUP_DOC);
  const banned = /paid|photorealistic|AI render|AI-generated/i;
  for (const heading of ["Purpose", "Rules", "Assets", "Variants", "Fallback", "Sources"]) assert.ok(!banned.test(section(doc, heading)), `${heading} must not name them`);
  const dont = section(doc, "Do and don't");
  const [doList, dontList] = dont.split("Don't:");
  assert.ok(!banned.test(doList), "Do list must not name them");
  assert.ok(/photorealistic AI renders/.test(dontList) && /paid mockup files/.test(dontList));
});

test("area 11 is approved by the owner with a fallback, and the page is linked and listed", () => {
  const text = read(MOCKUP_DOC);
  assert.deepEqual(applicationProblems(MOCKUP_DOC, text), []);
  assert.ok(/\n## Status\n\n`approved`\n\nApproved by the owner on 06\.12\.2026/.test(text));
  assert.ok(read("docs/brand/README.md").includes("examples/brand/mockups.html"));
  assert.ok(read("docs/quality-bar.md").includes("examples/brand/mockups.html"));
});

test("README: areas 9 to 15 are listed as approved", () => {
  const readme = read("docs/brand/README.md");
  for (let area = 9; area <= 15; area++) assert.ok(new RegExp(`\\| ${area} \\| [^|]+ \\| \\[[^\\]]+\\]\\([^)]+\\) \\| \`approved\` \\|`).test(readme), `area ${area}`);
});

test("the new files hold no German", () => {
  // Entscheidung von EOS: this test file is not scanned any more, because the test names of EHS-2400 are German by the task.
  for (const file of [...AREA_FILES, "examples/brand/social.html", ...PRINT_FILES, ...PRINT_PAGES, MOCKUP_DOC, MOCKUP_PAGE]) {
    assert.deepEqual(germanLines(read(file)), [], `${file}: German text on these lines`);
  }
});
