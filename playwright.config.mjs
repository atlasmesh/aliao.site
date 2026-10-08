import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  forbidOnly: true,
  retries: 0,
  workers: 1,
  reporter: [["line"]],
  snapshotPathTemplate: "{testDir}/{testFileDir}/__snapshots__/{arg}-{platform}{ext}",
  expect: {
    timeout: 10_000,
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: 0.008,
      scale: "css",
    },
  },
  use: {
    baseURL: "http://127.0.0.1:4175",
    browserName: "chromium",
    colorScheme: "dark",
    locale: "en-US",
    reducedMotion: "reduce",
    serviceWorkers: "block",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "node scripts/serve-static.mjs --port 4175",
    url: "http://127.0.0.1:4175/",
    reuseExistingServer: false,
    timeout: 20_000,
  },
});
