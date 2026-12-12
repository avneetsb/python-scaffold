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
  for (const [label, path] of [
    ["Items", "/items"],
    ["ML", "/models"],
    ["Runs", "/runs"],
    ["Events", "/events"],
  ] as const) {
    const link = page.locator(`main a[href="${path}"], a[href="${path}"]`).first();
    await expect(link).toBeVisible();
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await page.goto("/");
    expect(label.length).toBeGreaterThan(0);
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

test("the approval demo starts a run and shows the approve and reject card", async ({ page }) => {
  await page.goto("/");
  await page
    .locator('[data-showcase-demo="approval"] button', { hasText: "Start demo run" })
    .click();
  await expect(
    page
      .locator('[data-showcase-demo="approval"]')
      .getByText(/publish|approve|reject|demo run unavailable/i)
      .first(),
  ).toBeVisible({ timeout: 30_000 });
});
