import { test, expect } from "@playwright/test";
import { examplePages, setTheme, slug, THEMES, WIDTHS } from "./pages.mjs";

// Baselines are created by the first real browser run; until then they are 'open' in docs/quality-bar.md.
for (const path of examplePages()) {
  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      test(`visual ${path} ${theme} ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await setTheme(page, theme);
        await expect(page).toHaveScreenshot(`${slug(path)}-${theme}-${width}.png`, { fullPage: true, animations: "disabled" });
      });
    }
  }
}
