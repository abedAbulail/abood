import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests", fullyParallel: false, workers: 1, timeout: 120000,
  expect: { timeout: 20000 },
  use: { baseURL: process.env.TEST_BASE_URL || "http://localhost:3000", browserName: "chromium", viewport: { width: 1440, height: 1000 }, screenshot: "only-on-failure", trace: "off" },
  reporter: [["list"]]
});
