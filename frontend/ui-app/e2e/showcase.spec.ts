/**
 * End-to-end checks of the homepage showcase (docs/specs/homepage-showcase.md, bead scaffold-9nf).
 * Runs against the local stack (`make up`) or any baseURL set by E2E_BASE_URL. Each test names the
 * spec scenario it verifies.
 */
import { expect, test } from "@playwright/test";

import { SHOWCASE_COMPONENTS } from "../src/showcase/manifest";

test("the homepage returns 200 and shows a section for every design-system component", async ({
  page,
}) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  for (const name of SHOWCASE_COMPONENTS) {
    await expect(page.locator(`[data-showcase-component="${name}"]`)).toHaveCount(1);
  }
});

test("the homepage shows a section for each ui-app page, each linking to its page", async ({
  page,
}) => {
  await page.goto("/");
  for (const path of ["/items", "/models", "/runs", "/events"]) {
    const link = page.locator(`a[href="${path}"]`).first();
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await page.goto("/");
  }
});

test("a service that is unreachable shows an unavailable state and the page still loads", async ({
  page,
}) => {
  await page.route("**/api/health", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator('[data-showcase-service="example-service"]')).toContainText(
    "service unavailable",
  );
  await expect(page.getByTestId("homepage-showcase")).toBeVisible();
});

test("the approval demo shows the approve and reject card, and approval completes the run", async ({
  page,
}) => {
  await page.goto("/");
  const demo = page.locator('[data-showcase-demo="approval"]');
  await demo.getByRole("button", { name: "Start demo run" }).click();
  await expect(demo.getByRole("button", { name: /^approve$/i })).toBeVisible({ timeout: 30_000 });
  await expect(demo.getByRole("button", { name: /^reject$/i })).toBeVisible();
  await demo.getByRole("button", { name: /^approve$/i }).click();
  await expect(demo.locator("[data-showcase-run-status]")).toHaveAttribute(
    "data-showcase-run-status",
    "succeeded",
    { timeout: 30_000 },
  );
});

test("rejecting the demo run completes it without publishing", async ({ page }) => {
  await page.goto("/");
  const demo = page.locator('[data-showcase-demo="approval"]');
  await demo.getByRole("button", { name: "Start demo run" }).click();
  await expect(demo.getByRole("button", { name: /^reject$/i })).toBeVisible({ timeout: 30_000 });
  await demo.getByRole("button", { name: /^reject$/i }).click();
  const status = demo.locator("[data-showcase-run-status]");
  await expect(status).toBeVisible({ timeout: 30_000 });
  // A rejected publish step fails the run (api_runs.derive_status: run.failed -> "failed"); it is
  // terminal and never reaches "succeeded".
  await expect(status).toHaveAttribute("data-showcase-run-status", "failed");
});

test("the homepage first contentful paint is at most 2000 ms", async ({ page }) => {
  await page.goto("/");
  const fcp = await page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        const entry = performance
          .getEntriesByType("paint")
          .find((e) => e.name === "first-contentful-paint");
        if (entry) resolve(entry.startTime);
        else
          new PerformanceObserver((list) => {
            const found = list.getEntries().find((e) => e.name === "first-contentful-paint");
            if (found) resolve(found.startTime);
          }).observe({ type: "paint", buffered: true });
      }),
  );
  expect(fcp).toBeLessThanOrEqual(2000);
});

test("the homepage links to Storybook, and Storybook answers at that address", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: "Open Storybook" });
  await expect(link).toHaveAttribute("href", "http://localhost:6006");
  // Reachability, not just the href: Storybook must serve its index.
  const response = await request.get("http://localhost:6006/");
  expect(response.status()).toBe(200);
});
