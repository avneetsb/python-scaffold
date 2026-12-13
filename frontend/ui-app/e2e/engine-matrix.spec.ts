import { expect, test } from "@playwright/test";

// Cross-engine matrix (scaffold-rx1.6.1): every catalog component section on the homepage renders
// in Chromium, Firefox and WebKit with no uncaught page error. Rendering only; interaction
// behaviour is covered by the design-system suites and the engine smoke spec.
const BASE = process.env.SHOWCASE_URL ?? "http://localhost:4173/";

test("every catalog component section renders with no uncaught page error", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(BASE, { waitUntil: "load" });
  const sections = page.locator("section[data-showcase-component]");
  const count = await sections.count();
  expect(count, "catalog sections rendered").toBeGreaterThan(200);
  const states = await page.locator("[data-showcase-state]").count();
  expect(states, "state cells rendered").toBeGreaterThan(count);
  expect(pageErrors, "uncaught page errors").toEqual([]);
});
