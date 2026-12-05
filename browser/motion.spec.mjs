import { test, expect } from "@playwright/test";

const PAGE = "/examples/motion/index.html";

// Runs in "chromium" (reduced motion) and in "chromium-motion" (motion): the page branches on the media query of the project.
const isReduced = (page) => page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches);

test("dialog enters and leaves with motion, and in one step with reduced motion", async ({ page }) => {
  await page.goto(PAGE);
  const reduced = await isReduced(page);
  const overlay = page.locator(".rj-overlay");
  const animations = () => overlay.evaluate((el) => el.getAnimations({ subtree: true }).length);

  await page.getByRole("button", { name: "Show dialog" }).click();
  await expect(overlay).toBeVisible();
  if (reduced) expect(await animations()).toBe(0);
  else expect(await animations()).toBeGreaterThan(0);

  await page.keyboard.press("Escape");
  await expect(overlay).toBeHidden();
  expect(await animations()).toBe(0);
});

test("toast enters and leaves with motion, and in one step with reduced motion", async ({ page }) => {
  await page.goto(PAGE);
  const reduced = await isReduced(page);
  await page.getByRole("button", { name: "Show toast" }).click();
  const toast = page.locator(".rj-toast");
  await expect(toast).toBeVisible();
  const running = await toast.evaluate((el) => el.getAnimations().length);
  if (reduced) expect(running).toBe(0);
  else expect(running).toBeGreaterThan(0);
  await toast.getByRole("button", { name: "Dismiss message" }).click();
  await expect(toast).toHaveCount(0);
});

test("loops run with motion and stop with reduced motion", async ({ page }) => {
  await page.goto(PAGE);
  const reduced = await isReduced(page);
  const loops = await page.locator("#p6 .rj-spinner, #p6 .rj-skeleton__line").evaluateAll((els) => els.map((el) => el.getAnimations().length));
  expect(loops.length).toBeGreaterThan(0);
  for (const count of loops) {
    if (reduced) expect(count).toBe(0);
    else expect(count).toBeGreaterThan(0);
  }
});

test("every pattern P1 to P6 and S1 to S4 is on the page and its content is complete", async ({ page }) => {
  await page.goto(PAGE);
  for (const id of ["P1", "P2", "P3", "P4", "P5", "P6", "S1", "S2", "S3", "S4"]) await expect(page.locator(`[data-pattern="${id}"]`)).toBeVisible();
  await expect(page.locator(".reveal li")).toHaveCount(4);
  await expect(page.locator(".story li")).toHaveCount(3);
  await expect(page.locator(".sharpen")).toHaveText("Calm and precise");
});
