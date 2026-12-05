import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { SEEDED_FIXTURE, SMALL_TARGET_FIXTURE, smallTargets } from "./pages.mjs";

test("seeded violation fails", async ({ page }) => {
  await page.goto(SEEDED_FIXTURE);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => v.id)).toContain("button-name");
});

test("too small target size is detected", async ({ page }) => {
  await page.goto(SMALL_TARGET_FIXTURE);
  expect(await smallTargets(page)).toEqual(["button#tiny 10x10"]);
});
