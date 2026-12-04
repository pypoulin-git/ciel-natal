import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests (e2e/).
 *
 * - Locally: against the dev server on port 3335 (reused if already running).
 * - In CI: against a production build (`next start`), so what is tested is
 *   what Vercel serves. The workflow runs `npm run build` first.
 * - BASE_URL points the suite at any deployed site instead (a Vercel
 *   preview, or production for a read-only check).
 */
const isCI = !!process.env.CI;

export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3335",
    locale: "fr-CA",
    timezoneId: "America/Toronto",
    // Measure the settled page, not an entrance animation.
    contextOptions: { reducedMotion: "reduce" },
    trace: "retain-on-failure",
    // Local runs can reuse an installed browser: PW_CHANNEL=msedge (or chrome).
    ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}),
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      // The phone run covers the journey; a11y and site checks run once.
      testMatch: /(parcours|smoke)\.spec\.ts/,
    },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: isCI ? "npm run start" : "npm run dev",
        url: "http://localhost:3335",
        reuseExistingServer: !isCI,
        timeout: 120_000,
      },
});
