import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;

// Entscheidung von EOS: outputDir liegt unter node_modules/.cache, damit nichts eingecheckt wird und .gitignore unverändert bleibt.
export default defineConfig({
  testDir: "browser",
  testMatch: "**/*.spec.mjs",
  outputDir: "node_modules/.cache/playwright-results",
  snapshotPathTemplate: "{testDir}/__screenshots__/{testFilePath}/{arg}{ext}",
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    colorScheme: "light",
    reducedMotion: "reduce",
  },
  // Entscheidung von EOS: The task names playwright.config.ts; the repository has playwright.config.mjs, so this file is changed.
  // Entscheidung von EOS: "chromium" keeps reduced motion for every spec, motion.spec.mjs included; "chromium-motion" runs only that spec, with motion.
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "chromium-motion", testMatch: "**/motion.spec.mjs", use: { ...devices["Desktop Chrome"], reducedMotion: "no-preference" } },
  ],
  webServer: {
    command: "node browser/serve.mjs",
    url: `http://127.0.0.1:${PORT}/package.json`,
    env: { PORT: String(PORT) },
    reuseExistingServer: !process.env.CI,
  },
});
