/**
 * Smoke: start a run in the browser, approve its gated publish step, see it complete
 * (scaffold-ogp.8.4.1). Needs the local stack (make up); LLM_MODE=fake, no key.
 */
import { expect, test } from "@playwright/test";

test("a run starts, waits for approval, and completes after approval", async ({ page }) => {
  const runId = `e2e-${Date.now()}`;
  await page.goto("/runs");

  await page.getByLabel(/workflow/i).fill("research-and-summarize");
  await page.getByLabel(/run id/i).fill(runId);
  await page.getByLabel(/url/i).fill("https://example.com/e2e");
  await page.getByRole("button", { name: /start run/i }).click();

  await expect(page.getByText(/is waiting for approval/i)).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: /^approve$/i }).click();

  await expect(page.getByTestId("step-publish")).toHaveAttribute("data-status", "succeeded", {
    timeout: 30_000,
  });
});
