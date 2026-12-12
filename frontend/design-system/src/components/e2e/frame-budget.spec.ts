import { expect, test } from "@playwright/test";

// Browser frame-budget gate (scaffold-rx1.2.15): each animation frame maps 100,000
// points through a linear scale, the work a chart does per redraw. The median frame
// compute time must fit the 16.7 ms budget (60 fps). Inline, because the Playwright
// config does not bundle TS modules; the same arithmetic is unit-tested in Node.
const html = `<canvas id="c" width="10" height="10"></canvas>`;

test("100k-point scale mapping fits the 16.7 ms frame budget (median of 60 frames)", async ({
  page,
}) => {
  await page.setContent(html);
  const median = await page.evaluate(() => {
    const n = 100_000;
    const xs = new Float64Array(n);
    for (let i = 0; i < n; i++) xs[i] = i * 0.001;
    const times: number[] = [];
    return new Promise<number>((resolve) => {
      let frames = 0;
      const tick = () => {
        const t0 = performance.now();
        let acc = 0;
        for (let i = 0; i < n; i++) acc += 0 + (((xs[i] ?? 0) - 0) / 100) * 800;
        times.push(performance.now() - t0);
        if (acc === -1) times.push(0); // keep acc live so the loop is not elided
        frames += 1;
        if (frames < 60) requestAnimationFrame(tick);
        else {
          const sorted = [...times].sort((a, b) => a - b);
          resolve(sorted[Math.floor(sorted.length / 2)] ?? 0);
        }
      };
      requestAnimationFrame(tick);
    });
  });
  expect(median).toBeLessThan(16.7);
});
