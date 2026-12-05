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
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "node browser/serve.mjs",
    url: `http://127.0.0.1:${PORT}/package.json`,
    env: { PORT: String(PORT) },
    reuseExistingServer: !process.env.CI,
  },
});
