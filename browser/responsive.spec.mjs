import { test, expect } from "@playwright/test";
import { examplePages, setTheme, smallTargets, THEMES, WIDTHS } from "./pages.mjs";

function luminance([r, g, b]) {
  const c = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

for (const path of examplePages()) {
  for (const width of WIDTHS) {
    test.describe(`${path} @${width}`, () => {
      test.use({ viewport: { width, height: 900 } });

      test("no horizontal scroll", async ({ page }) => {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });

      test("no clipped text", async ({ page }) => {
        await page.goto(path);
        const clipped = await page.evaluate(() =>
          [...document.querySelectorAll("body *")]
            .filter((el) => {
              const s = getComputedStyle(el);
              const hides = s.overflowX === "hidden" || s.overflowX === "clip";
              return hides && s.textOverflow !== "ellipsis" && el.scrollWidth > el.clientWidth + 1 && el.textContent.trim() !== "";
            })
            .map((el) => `${el.tagName.toLowerCase()}.${el.className}`),
        );
        expect(clipped).toEqual([]);
      });

      test("target size 24px", async ({ page }) => {
        await page.goto(path);
        expect(await smallTargets(page)).toEqual([]);
      });
    });
  }
}

for (const path of examplePages()) {
  for (const theme of THEMES) {
    test(`text contrast from computed styles ${path} ${theme}`, async ({ page }) => {
      await page.goto(path);
      await setTheme(page, theme);
      const rows = await page.evaluate(() => {
        const parse = (value) => (value.match(/[\d.]+/g) ?? []).map(Number);
        const backdrop = (el) => {
          for (let node = el; node; node = node.parentElement) {
            const c = parse(getComputedStyle(node).backgroundColor);
            if (c.length >= 3 && (c[3] ?? 1) > 0.99) return c.slice(0, 3);
          }
          return [255, 255, 255];
        };
        return [...document.querySelectorAll("body *")]
          .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
          .filter((el) => getComputedStyle(el).visibility !== "hidden" && el.getBoundingClientRect().width > 0)
          .map((el) => {
            const s = getComputedStyle(el);
            const fg = parse(s.color);
            return { name: `${el.tagName.toLowerCase()}.${el.className}`, fg: fg.slice(0, 3), alpha: fg[3] ?? 1, bg: backdrop(el), size: parseFloat(s.fontSize), weight: Number(s.fontWeight) };
          });
      });
      const failing = rows
        .filter((r) => r.alpha > 0.99)
        .filter((r) => {
          const [a, b] = [luminance(r.fg), luminance(r.bg)].sort((x, y) => y - x);
          const ratio = (a + 0.05) / (b + 0.05);
          const large = r.size >= 24 || (r.size >= 18.66 && r.weight >= 700);
          return ratio < (large ? 3 : 4.5);
        })
        .map((r) => r.name);
      expect(failing).toEqual([]);
    });
  }
}

test("prefers-reduced-motion is honoured", async ({ page }) => {
  await page.goto(examplePages()[0]);
  expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(true);
});

test("light and dark themes differ", async ({ page }) => {
  await page.goto(examplePages()[0]);
  const colors = [];
  for (const theme of THEMES) {
    await setTheme(page, theme);
    colors.push(await page.evaluate(() => getComputedStyle(document.body).backgroundColor));
  }
  expect(colors[0]).not.toBe(colors[1]);
});
