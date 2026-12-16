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
