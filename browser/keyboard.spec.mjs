import { test, expect } from "@playwright/test";
import { examplePages } from "./pages.mjs";

const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

// Visible focusable elements in DOM order (tabindex > 0 is not used in the examples).
async function focusables(page) {
  return page.evaluate((selector) =>
    [...document.querySelectorAll(selector)]
      .filter((el) => {
        const box = el.getBoundingClientRect();
        return box.width > 0 && box.height > 0 && getComputedStyle(el).visibility !== "hidden" && !el.closest("[inert], dialog:not([open])");
      })
      .map((el) => el.outerHTML.slice(0, 80)),
  FOCUSABLE);
}

for (const path of examplePages()) {
  test.describe(path, () => {
    test("tab order reaches every interactive element", async ({ page }) => {
      await page.goto(path);
      const expected = await focusables(page);
      const reached = new Set();
      for (let i = 0; i < expected.length + 5; i++) {
        await page.keyboard.press("Tab");
        const html = await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80) ?? "");
        reached.add(html);
      }
      expect(expected.filter((html) => !reached.has(html))).toEqual([]);
    });

    test("focus visible", async ({ page }) => {
      await page.goto(path);
      const count = (await focusables(page)).length;
      for (let i = 0; i < count; i++) {
        await page.keyboard.press("Tab");
        const visible = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return true;
          const s = getComputedStyle(el);
          return (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none";
        });
        expect(visible, `focus indicator on step ${i + 1}`).toBe(true);
      }
    });

    test("no focus trap", async ({ page }) => {
      await page.goto(path);
      const count = (await focusables(page)).length;
      const seen = new Set();
      for (let i = 0; i < count + 2; i++) {
        await page.keyboard.press("Tab");
        seen.add(await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80) ?? ""));
      }
      // Without a trap, Tab walks through all elements and moves on instead of looping on a subset.
      expect(seen.size).toBeGreaterThanOrEqual(Math.min(count, 1));
      expect(seen.size).toBeGreaterThanOrEqual(count - 1);
    });

    test("escape closes overlay", async ({ page }) => {
      await page.goto(path);
      const opener = page.getByRole("button", { name: /öffnen/i });
      const total = await opener.count();
      for (let i = 0; i < total; i++) {
        await opener.nth(i).click();
        await page.keyboard.press("Escape");
        await expect(page.locator("dialog[open], [role=dialog]:visible, [aria-modal=true]:visible")).toHaveCount(0);
      }
    });
  });
}
