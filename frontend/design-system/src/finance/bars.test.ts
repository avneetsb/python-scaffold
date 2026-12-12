import { describe, expect, it } from "vitest";
import { TIMEFRAME_MS, aggregate, bucketStart, typicalPrice, type Tick } from "./bars";

const MIN = TIMEFRAME_MS["1m"];

const ticks: Tick[] = [
  { timeMs: 0, priceMinor: 100n, quantity: 1n },
  { timeMs: 30_000, priceMinor: 105n, quantity: 1n },
  { timeMs: 59_999, priceMinor: 98n, quantity: 2n },
  { timeMs: 60_000, priceMinor: 110n, quantity: 1n },
  { timeMs: 180_000, priceMinor: 90n, quantity: 3n },
];

describe("bucketStart (UTC aligned, floor for negative times)", () => {
  it("aligns to the start of the containing bucket", () => {
    expect(bucketStart(119_999, MIN)).toBe(60_000);
    expect(bucketStart(120_000, MIN)).toBe(120_000);
  });

  it("floors negative times rather than truncating toward zero", () => {
    expect(bucketStart(-1, MIN)).toBe(-60_000);
  });

  it("rejects a non-positive timeframe", () => {
    expect(() => bucketStart(0, 0)).toThrow();
  });
});

describe("aggregate (exact OHLCV)", () => {
  it("computes open, high, low, close, volume and trade count for the first bucket", () => {
    const { bars } = aggregate(ticks, MIN);
    expect(bars[0]).toEqual({
      bucketStartMs: 0,
      open: 100n,
      high: 105n,
      low: 98n,
      close: 98n,
      volume: 4n,
      trades: 3,
    });
  });

  it("a single-trade bucket has open = high = low = close", () => {
    const { bars } = aggregate(ticks, MIN);
    expect(bars[1]).toEqual({
      bucketStartMs: 60_000,
      open: 110n,
      high: 110n,
      low: 110n,
      close: 110n,
      volume: 1n,
      trades: 1,
    });
  });

  it("reports the empty bucket between trades as a gap and does not invent a bar", () => {
    const { bars, gaps } = aggregate(ticks, MIN);
    expect(bars.map((b) => b.bucketStartMs)).toEqual([0, 60_000, 180_000]);
    expect(gaps).toEqual([120_000]);
  });

  it("sorts unsorted input by time before aggregating", () => {
    const shuffled = [ticks[3], ticks[0], ticks[4], ticks[2], ticks[1]].filter(
      (t): t is Tick => t !== undefined,
    );
    expect(aggregate(shuffled, MIN)).toEqual(aggregate(ticks, MIN));
  });

  it("returns no bars and no gaps for no ticks", () => {
    expect(aggregate([], MIN)).toEqual({ bars: [], gaps: [] });
  });

  it("rejects a tick with zero quantity", () => {
    expect(() => aggregate([{ timeMs: 0, priceMinor: 1n, quantity: 0n }], MIN)).toThrow();
  });
});

describe("typicalPrice (exact, half away from zero)", () => {
  it("(105 + 98 + 98) / 3 = 100.33 rounds to 100 minor units", () => {
    const { bars } = aggregate(ticks, MIN);
    expect(typicalPrice(bars[0] as NonNullable<(typeof bars)[number]>)).toBe(100n);
  });

  it("(110 + 110 + 110) / 3 is exactly 110", () => {
    const { bars } = aggregate(ticks, MIN);
    expect(typicalPrice(bars[1] as NonNullable<(typeof bars)[number]>)).toBe(110n);
  });
});

describe("timeframes", () => {
  it("defines 1m, 5m, 15m, 1h and 1d in milliseconds", () => {
    expect(TIMEFRAME_MS).toEqual({
      "1m": 60_000,
      "5m": 300_000,
      "15m": 900_000,
      "1h": 3_600_000,
      "1d": 86_400_000,
    });
  });
});
