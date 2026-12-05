import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { ROOT } from "./serve.mjs";

export const WIDTHS = [320, 768, 1024, 1440];
export const THEMES = ["light", "dark"];

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : entry.name.endsWith(".html") ? [join(dir, entry.name)] : [],
  );
}

// All examples/**/*.html as URL paths, discovered from the file system.
export function examplePages() {
  return walk(join(ROOT, "examples"))
    .map((file) => "/" + relative(ROOT, file).split(sep).join("/"))
    .sort();
}

export const SEEDED_FIXTURE = "/browser/fixtures/seeded-violation.html";
export const SMALL_TARGET_FIXTURE = "/browser/fixtures/small-target.html";

export const slug = (page) => page.replace(/^\/examples\//, "").replace(/\.html$/, "").replace(/\//g, "-");

export async function setTheme(page, theme) {
  await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
}

// Lists visible interactive elements that are smaller than 24x24 CSS px (WCAG 2.2 SC 2.5.8).
export function smallTargets(page) {
  return page.evaluate(() => {
    const selector = "a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=switch], [tabindex]:not([tabindex='-1'])";
    return [...document.querySelectorAll(selector)]
      .map((el) => ({ el, box: el.getBoundingClientRect(), style: getComputedStyle(el) }))
      .filter(({ box, style }) => box.width > 0 && box.height > 0 && style.visibility !== "hidden")
      .filter(({ box }) => box.width < 24 || box.height < 24)
      .map(({ el, box }) => `${el.tagName.toLowerCase()}#${el.id} ${Math.round(box.width)}x${Math.round(box.height)}`);
  });
}
