import { defineConfig, devices } from "@playwright/test";

/**
 * Cross-engine test configuration (decision D6, D1): Chromium, Firefox and
 * WebKit (the Safari engine). Playwright is a dev-only test tool; it adds no
 * runtime dependency. Each project runs the same specs in one engine, so a
 * feature with a fallback is checked in every engine it claims to support.
 */

// Only the CI flag is read; declared here so the config needs no @types/node.
declare const process: { env: Record<string, string | undefined> };

export const PROJECT_NAMES = ["chromium", "firefox", "webkit"] as const;

const inCi = Boolean(process.env["CI"]);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: inCi,
  retries: inCi ? 2 : 0,
  reporter: [["list"]],
  use: {
    trace: "on-first-retry",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
