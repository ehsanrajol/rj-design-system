import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { examplePages, setTheme, THEMES } from "./pages.mjs";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const path of examplePages()) {
  for (const theme of THEMES) {
    test(`axe wcag22 aa ${path} ${theme}`, async ({ page }) => {
      await page.goto(path);
      await setTheme(page, theme);
      const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  }
}
