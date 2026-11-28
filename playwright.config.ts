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
  // BASE_URL=https://orbact.vercel.app runs the same suites against a deployment instead of a local server.
  use: { baseURL: process.env.BASE_URL ?? `http://localhost:${PORT}`, trace: "retain-on-failure" },
  webServer: process.env.BASE_URL
    ? undefined
    : { command: `npm run start -- -p ${PORT}`, url: `http://localhost:${PORT}`, reuseExistingServer: !process.env.CI, timeout: 120_000 },
  projects: [
    { name: "smoke", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "a11y", grep: /@a11y/, use: { ...devices["Pixel 7"], viewport: { width: 375, height: 812 } } },
  ],
});
