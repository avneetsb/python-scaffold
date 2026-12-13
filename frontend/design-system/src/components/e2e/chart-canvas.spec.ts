import { expect, test } from "@playwright/test";
import { COLOR_BRAND_500 } from "../../tokens/colors";

// Browser draw check for the canvas series body (scaffold-rx1.2.11). The polyline
// uses the same half-pixel coordinates as chart-canvas.test.ts (moveTo 0.5 100.5,
// lineTo 50.5 0.5), and the pixel on that line must be painted in every engine.
const html = `
<canvas id="c" width="100" height="100"></canvas>
<script>
  const ctx = document.getElementById("c").getContext("2d");
  ctx.strokeStyle = "${COLOR_BRAND_500}";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0.5, 100.5);
  ctx.lineTo(50.5, 0.5);
  ctx.stroke();
</script>`;

test("the series polyline paints the pixel on its path", async ({ page }) => {
  await page.setContent(html);
  const alphaOnLine = await page.evaluate(() => {
    const c = document.getElementById("c") as HTMLCanvasElement;
    const d = c.getContext("2d")!.getImageData(25, 50, 1, 1).data;
    return d[3];
  });
  expect(alphaOnLine).toBeGreaterThan(0);
});

test("an off-path pixel stays transparent", async ({ page }) => {
  await page.setContent(html);
  const alphaOffLine = await page.evaluate(() => {
    const c = document.getElementById("c") as HTMLCanvasElement;
    return c.getContext("2d")!.getImageData(90, 10, 1, 1).data[3];
  });
  expect(alphaOffLine).toBe(0);
});
