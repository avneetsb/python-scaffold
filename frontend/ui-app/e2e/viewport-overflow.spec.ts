import { expect, test } from "@playwright/test";

// Viewport gate (scaffold-rx1.6.3): the homepage showcase has no horizontal overflow at
// 360, 768 and 1280 px. document.scrollWidth must not exceed the viewport width.
const BASE = process.env.SHOWCASE_URL ?? "http://localhost:4173/";
const WIDTHS = [360, 768, 1280];

for (const width of WIDTHS) {
  test(`homepage has no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(BASE, { waitUntil: "load" });
    const { scrollWidth, clientWidth } = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(
      scrollWidth,
      `scrollWidth ${scrollWidth} vs viewport ${clientWidth}`,
    ).toBeLessThanOrEqual(width);
  });
}
