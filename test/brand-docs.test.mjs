// Brand standard (EHS-2373): docs/brand/ holds one file per area with fixed headings, the variant axes and a valid status.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const dir = new URL("../docs/brand/", import.meta.url);
const read = (name) => readFileSync(new URL(name, dir), "utf8");

const AREAS = [
  ["01-primary-logo.md", "01 Primary Logo"],
  ["02-logomark.md", "02 Logomark"],
  ["03-logo-clearspace.md", "03 Logo Clearspace"],
  ["04-primary-typeface.md", "04 Primary Typeface"],
  ["05-typeface-hierarchy.md", "05 Typeface Hierarchy"],
  ["06-color-palette.md", "06 Color Palette"],
  ["07-brand-imagery.md", "07 Brand Imagery"],
  ["08-graphic-patterns.md", "08 Graphic Patterns"],
  ["09-social-media-creatives.md", "09 Social Media Creatives"],
  ["10-social-media-page-banners.md", "10 Social Media Page Banners"],
  ["11-brand-mockups.md", "11 Brand Mockups"],
  ["12-business-card.md", "12 Business Card"],
  ["13-brand-billboard.md", "13 Brand Billboard"],
  ["14-brand-merch.md", "14 Brand Merch"],
  ["15-conference-display.md", "15 Conference Display"],
];
const HEADINGS = ["Purpose", "Rules", "Assets", "Variants", "Do and don't", "Fallback", "Status", "Sources"];
const AXES = ["Ground and colour", "Topic", "Audience", "Format and size", "Language and direction"];
const STATUS = ["approved", "proposed", "open", "defined, not produced"];

// Text of one "## heading" section, without the heading line.
function section(text, heading) {
  const start = text.indexOf(`\n## ${heading}\n`);
  if (start < 0) return "";
  const rest = text.slice(start + heading.length + 5);
  const end = rest.search(/^## /m);
  return (end < 0 ? rest : rest.slice(0, end)).trim();
}

// The status is the first line of the Status section, in backticks.
function statusOf(text) {
  const match = /^`([^`]+)`$/.exec(section(text, "Status").split("\n")[0]);
  return match ? match[1] : null;
}

// Every problem of one area file; an empty list means the file follows the template.
function areaProblems(name, title, text) {
  const problems = [];
  if (!text.startsWith(`# ${title}\n`)) problems.push(`${name}: title is not "${title}"`);
  const found = [...text.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  for (const heading of HEADINGS) {
    if (!found.includes(heading)) problems.push(`${name}: heading "${heading}" is missing`);
    else if (!section(text, heading)) problems.push(`${name}: section "${heading}" is empty`);
  }
  if (!problems.length && found.join("|") !== HEADINGS.join("|")) problems.push(`${name}: headings are not in the fixed order`);
  for (const axis of AXES) {
    if (!section(text, "Variants").includes(`| ${axis} |`)) problems.push(`${name}: variant axis "${axis}" is missing`);
  }
  const status = statusOf(text);
  if (!STATUS.includes(status)) problems.push(`${name}: status "${status}" is not allowed`);
  return problems;
}

test("docs/brand holds the README and the 15 area files", () => {
  assert.deepEqual(readdirSync(dir).sort(), [...AREAS.map(([name]) => name), "README.md"]);
});

test("every area file has the fixed headings, the variant axes and an allowed status", () => {
  assert.deepEqual(AREAS.flatMap(([name, title]) => areaProblems(name, title, read(name))), []);
});

test("the README lists every area with the status of its file", () => {
  const readme = read("README.md");
  for (const [name, title] of AREAS) {
    const row = `| ${Number(title.slice(0, 2))} | ${title.slice(3)} | [${name}](${name}) | \`${statusOf(read(name))}\` |`;
    assert.ok(readme.includes(row), `README row is missing or outdated: ${row}`);
  }
  for (const status of STATUS) assert.ok(readme.includes(`| \`${status}\` |`), `README does not explain ${status}`);
});

test("a missing heading, a missing axis and an unknown status are reported", () => {
  const [name, title] = AREAS[0];
  const text = read(name);
  assert.deepEqual(areaProblems(name, title, text.replace("\n## Fallback\n", "\n")), [`${name}: heading "Fallback" is missing`]);
  assert.deepEqual(areaProblems(name, title, text.replace("| Audience |", "| Readers |")), [`${name}: variant axis "Audience" is missing`]);
  const done = text.replace(/(\n## Status\n\n)`[^`]+`/, "$1`done`");
  assert.deepEqual(areaProblems(name, title, done), [`${name}: status "done" is not allowed`]);
});
