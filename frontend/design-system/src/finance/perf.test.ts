import { describe, expect, it } from "vitest";
import { TIMEFRAME_MS, aggregate, type Tick } from "./bars";
import { computeWindow } from "../components/kernels/virtual";

/**
 * Node half of the perf harness (scaffold-rx1.2.15). Builds 100k synthetic
 * ticks, aggregates them to one-minute bars, and checks exact output plus a
 * generous wall-clock gate. The browser frame-budget gate (16.7 ms per frame,
 * 60 fps) is a separate check that needs a real engine and is not run here.
 */

const TICKS = 100_000;

function syntheticTicks(n: number): Tick[] {
  const out: Tick[] = [];
  for (let i = 0; i < n; i++) {
    // One tick per 600 ms: 100k ticks span 60,000 s, i.e. 1000 one-minute buckets.
    out.push({ timeMs: i * 600, priceMinor: BigInt(10_000 + (i % 97)), quantity: 1n });
  }
  return out;
}

describe("perf harness (node): 100k ticks", () => {
  it("aggregates 100k ticks into exactly 1000 one-minute bars with exact volume", () => {
    const ticks = syntheticTicks(TICKS);
    const { bars, gaps } = aggregate(ticks, TIMEFRAME_MS["1m"]);
    expect(bars).toHaveLength(1000);
    expect(gaps).toHaveLength(0);
    const volume = bars.reduce((acc, b) => acc + b.volume, 0n);
    expect(volume).toBe(BigInt(TICKS));
  });

  it("aggregation of 100k ticks finishes within the node gate (5000 ms)", () => {
    const ticks = syntheticTicks(TICKS);
    const t0 = performance.now();
    aggregate(ticks, TIMEFRAME_MS["1m"]);
    const elapsed = performance.now() - t0;
    expect(elapsed).toBeLessThan(5000);
  });

  it("windowing a 100k-row list is constant work per frame", () => {
    const t0 = performance.now();
    for (let i = 0; i < 10_000; i++) {
      computeWindow({
        scrollTop: i * 7,
        viewportHeight: 600,
        rowCount: 100_000,
        rowHeight: 24,
        overscan: 4,
      });
    }
    const elapsed = performance.now() - t0;
    expect(elapsed).toBeLessThan(2000);
  });
});
