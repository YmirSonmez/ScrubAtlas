import { defineConfig, devices } from "@playwright/test";
const base = process.env.SITE_BASE?.replace(/\/$/, "") || "";
const url = "http://localhost:4322" + base + "/";
export default defineConfig({
  testDir: "./tests",
  testMatch: "*.spec.ts",
  fullyParallel: true,
  use: {
    baseURL: url,
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "npm run build && node scripts/serve-test.mjs",
    url,
    timeout: 120000,
    reuseExistingServer: false,
  },
});
