import { describe, expect, it } from "vitest";

import { bollinger, ema, macd, rsi, sma, vwap } from "./indicators";

// Exact-output fixtures for the live-chart indicators (research indicator-overlays.md and rsi-pane.md). Each expected
// series is worked out by hand from the formula in the research record.

describe("sma", () => {
  it("is the unweighted mean of the last period values, null before the first full window", () => {
    expect(sma([1, 2, 3, 4, 5], 3)).toEqual([null, null, 2, 3, 4]);
  });
});

describe("ema", () => {
  it("is seeded with the simple mean of the first period values, then smoothed with 2 / (period + 1)", () => {
    // Period 3: alpha 0.5. Seed (2 + 4 + 6) / 3 = 4; then 0.5 * 3 + 0.5 * 4 = 3.5; then 0.5 * 9 + 0.5 * 3.5 = 6.25.
    expect(ema([2, 4, 6, 3, 9], 3)).toEqual([null, null, 4, 3.5, 6.25]);
  });
});

describe("bollinger", () => {
  it("bands sit k population standard deviations from the simple mean", () => {
    // Window [2, 4, 6]: mean 4, population variance (4 + 0 + 4) / 3 = 8 / 3, so k = 2 gives spread 2 * sqrt(8 / 3).
    const b = bollinger([2, 4, 6], 3, 2);
    expect(b.middle).toEqual([null, null, 4]);
    expect(b.upper[2]).toBeCloseTo(4 + 2 * Math.sqrt(8 / 3), 10);
    expect(b.lower[2]).toBeCloseTo(4 - 2 * Math.sqrt(8 / 3), 10);
    expect(b.upper[0]).toBeNull();
  });
});

describe("vwap", () => {
  it("is the running sum of price times volume over the running sum of volume", () => {
    // (10 * 1 + 20 * 3) / (1 + 3) = 17.5; the first bar alone is its own price.
    expect(vwap([10, 20], [1, 3])).toEqual([10, 17.5]);
  });

  it("is null while the cumulative volume is zero", () => {
    expect(vwap([5, 7], [0, 2])).toEqual([null, 7]);
  });

  it("rejects prices and volumes of different lengths", () => {
    expect(() => vwap([1, 2], [1])).toThrow("same length");
  });
});

describe("rsi (Wilder)", () => {
  it("is 50 when average gain equals average loss, 25 to 75 by Wilder smoothing", () => {
    // Changes +1, -1, +1, -1 with period 2. Index 2: gain 0.5, loss 0.5, RS 1, RSI 50.
    // Index 3: gain (0.5 * 1 + 1) / 2 = 0.75, loss (0.5 * 1 + 0) / 2 = 0.25, RS 3, RSI 75.
    // Index 4: gain (0.75 + 0) / 2 = 0.375, loss (0.25 + 1) / 2 = 0.625, RS 0.6, RSI 37.5.
    expect(rsi([1, 2, 1, 2, 1], 2)).toEqual([null, null, 50, 75, 37.5]);
  });

  it("is 100 when there is no loss, and 50 when there is no movement", () => {
    expect(rsi([1, 2, 3, 4], 2)).toEqual([null, null, 100, 100]);
    expect(rsi([5, 5, 5, 5], 2)).toEqual([null, null, 50, 50]);
  });

  it("is all null while there are not period + 1 values", () => {
    expect(rsi([1, 2], 2)).toEqual([null, null]);
  });
});

describe("macd", () => {
  it("is the fast EMA minus the slow EMA, and the signal is an EMA of the MACD line", () => {
    const values = Array.from({ length: 40 }, (_, i) => 100 + ((i * 7) % 11));
    const m = macd(values);
    const fast = ema(values, 12);
    const slow = ema(values, 26);
    expect(m.macd[39]).toBeCloseTo((fast[39] ?? 0) - (slow[39] ?? 0), 10);
    expect(m.macd[24]).toBeNull();
  });

  it("starts the signal once nine MACD values exist, and a flat series gives zeros", () => {
    const m = macd(Array.from({ length: 40 }, () => 10));
    expect(m.macd[25]).toBe(0);
    expect(m.signal[32]).toBeNull();
    expect(m.signal[33]).toBe(0);
    expect(m.histogram[33]).toBe(0);
  });
});

describe("indicator periods", () => {
  it("rejects a period that is not a positive integer", () => {
    expect(() => sma([1, 2], 0)).toThrow("Period must be a positive integer");
    expect(() => rsi([1, 2, 3], 1.5)).toThrow("Period must be a positive integer");
  });
});
