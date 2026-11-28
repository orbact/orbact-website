import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

// smoke: every route renders with the security headers and no console errors (CI, desktop).
// a11y: the axe checks again at phone width (npm run test:a11y).
// Flows that write to Supabase (forms, chat) are not here: run them against a preview with test data.
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  webServer: {
    command: `npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: "smoke", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "a11y", grep: /@a11y/, use: { ...devices["Pixel 7"], viewport: { width: 375, height: 812 } } },
  ],
});
