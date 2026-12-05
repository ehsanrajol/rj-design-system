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

test("areas 9 and 10 are proposed with a fallback, and the page is linked", () => {
  for (const file of AREA_FILES) {
    const text = read(file);
    assert.deepEqual(applicationProblems(file, text), []);
    assert.ok(/\n## Status\n\n`proposed`\n/.test(text), file);
  }
  assert.ok(read("docs/brand/README.md").includes("examples/brand/social.html"));
  assert.ok(read("docs/quality-bar.md").includes("examples/brand/social.html"));
});

test("a missing fallback and an approval without release are reported", () => {
  const [name] = AREA_FILES;
  const text = read(name);
  assert.deepEqual(applicationProblems(name, text.replace("\n## Fallback\n", "\n")), [`${name}: Fallback section is missing`]);
  const approved = text.replace(/(\n## Status\n\n)`proposed`/, "$1`approved`");
  assert.deepEqual(applicationProblems(name, approved), [`${name}: status approved without a release`]);
  assert.deepEqual(applicationProblems(name, approved.replace("`approved`", "`approved`\n\nApproved by the owner on 01.01.2027.")), []);
});

test("the new files hold no German", () => {
  for (const file of [...AREA_FILES, "examples/brand/social.html", "test/brand-applications.test.mjs"]) {
    assert.deepEqual(germanLines(read(file)), [], `${file}: German text on these lines`);
  }
});
