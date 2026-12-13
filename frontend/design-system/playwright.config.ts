import { defineConfig, devices } from "@playwright/test";

// Cross-engine matrix (plan D6): Chromium, Firefox and WebKit over the e2e specs.
export default defineConfig({
  testDir: "src/components/e2e",
  fullyParallel: true,
  reporter: [["list"]],
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
