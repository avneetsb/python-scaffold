import { describe, expect, it } from "vitest";

import { drawdownPath, floorDiv, pnlBuckets, weekdayHourTotals } from "./trade-analytics";

// Literal fixtures, hand-computed (minor units). Edge cases the presets rely on: negative values floor toward minus
// infinity, empty buckets are kept, and a width must be a positive integer.

describe("trade analytics (research fin-analytics.md)", () => {
  it("floors toward negative infinity for a positive divisor", () => {
    expect(floorDiv(-5000n, 10000n)).toBe(-1n);
    expect(floorDiv(-10000n, 10000n)).toBe(-1n);
    expect(floorDiv(15000n, 10000n)).toBe(1n);
  });

  it("keeps empty buckets between the smallest and largest value", () => {
    expect(pnlBuckets([-30000, 20000], 10000).map((b) => b.count)).toEqual([1, 0, 0, 0, 0, 1]);
  });

  it("rejects a bucket width that is not a positive integer", () => {
    expect(() => pnlBuckets([1], 0)).toThrow("Bucket width must be a positive integer: 0");
    expect(() => pnlBuckets([1], 1.5)).toThrow("Bucket width must be a positive integer: 1.5");
  });

  it("starts the drawdown path at zero and tracks the running peak", () => {
    expect(drawdownPath([10000, -30000]).map((p) => p.fallMinor)).toEqual([0n, 0n, 30000n]);
  });

  it("counts weekday and hour cells with exact bigint totals", () => {
    const grid = weekdayHourTotals([
      { weekday: 0, hour: 23, netPnlMinor: 100 },
      { weekday: 0, hour: 23, netPnlMinor: -40 },
    ]);
    expect(grid[0]?.[23]).toEqual({ count: 2, netMinor: 60n });
    expect(grid[6]?.[0]).toEqual({ count: 0, netMinor: 0n });
  });
});
