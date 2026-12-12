import { describe, expect, it } from "vitest";
import {
  excursions,
  expectancyMinor,
  maxDrawdownMinor,
  profitFactor,
  sharpe,
  sortino,
  winRate,
} from "./metrics";

describe("winRate", () => {
  it("2 wins out of 4 trades is 0.5", () => {
    expect(winRate([100n, -50n, 200n, -30n])).toBe(0.5);
  });

  it("is null with no trades", () => {
    expect(winRate([])).toBeNull();
  });
});

describe("expectancyMinor (exact, half away from zero)", () => {
  it("(100 - 50 + 200 - 30) / 4 = 55", () => {
    expect(expectancyMinor([100n, -50n, 200n, -30n])).toBe(55n);
  });

  it("(100 - 50 + 200) / 3 = 83.33 rounds to 83", () => {
    expect(expectancyMinor([100n, -50n, 200n])).toBe(83n);
  });

  it("(-1 - 2) / 2 = -1.5 rounds away from zero to -2", () => {
    expect(expectancyMinor([-1n, -2n])).toBe(-2n);
  });

  it("is null with no trades", () => {
    expect(expectancyMinor([])).toBeNull();
  });
});

describe("profitFactor", () => {
  it("gross profit 300 over gross loss 80 is 3.75", () => {
    expect(profitFactor([100n, -50n, 200n, -30n])).toBe(3.75);
  });

  it("is null when there are no losing trades", () => {
    expect(profitFactor([100n, 200n])).toBeNull();
  });
});

describe("maxDrawdownMinor (peak to trough on the cumulative curve)", () => {
  it("curve 100, 50, 250, -50: worst fall is 250 - (-50) = 300", () => {
    expect(maxDrawdownMinor([100n, -50n, 200n, -300n])).toBe(300n);
  });

  it("a monotonically rising curve has no drawdown", () => {
    expect(maxDrawdownMinor([10n, 10n, 10n])).toBe(0n);
  });
});

describe("sharpe (sample standard deviation)", () => {
  it("returns [1, 3]: mean 2, sample sd sqrt(2), so sharpe is sqrt(2)", () => {
    expect(sharpe([1, 3])).toBeCloseTo(Math.SQRT2, 10);
  });

  it("is null when the standard deviation is zero", () => {
    expect(sharpe([2, 2, 2])).toBeNull();
  });

  it("subtracts a risk-free rate before dividing: [1, 3] with rf 1 gives 1/sqrt(2)", () => {
    expect(sharpe([1, 3], 1)).toBeCloseTo(1 / Math.SQRT2, 10);
  });
});

describe("sortino (downside deviation over all observations)", () => {
  it("returns [1, 3, -1]: mean 1, downside sqrt(1/3), so sortino is sqrt(3)", () => {
    expect(sortino([1, 3, -1])).toBeCloseTo(Math.sqrt(3), 9);
  });

  it("is null when there is no downside", () => {
    expect(sortino([1, 2])).toBeNull();
  });
});

describe("excursions (MAE and MFE, non-negative, over the open interval)", () => {
  // Entry 100, path 98 then 104 then 101: lowest 98, highest 104.
  const path = [98n, 104n, 101n];

  it("long: MAE is entry minus lowest (2), MFE is highest minus entry (4)", () => {
    expect(excursions(100n, path, "long")).toEqual({ mae: 2n, mfe: 4n });
  });

  it("short: MAE is the rise above entry (4), MFE is the fall below entry (2)", () => {
    expect(excursions(100n, path, "short")).toEqual({ mae: 4n, mfe: 2n });
  });

  it("a path that never goes against a long has MAE of zero", () => {
    expect(excursions(100n, [101n, 103n], "long").mae).toBe(0n);
  });

  it("an empty path gives zero excursions", () => {
    expect(excursions(100n, [], "long")).toEqual({ mae: 0n, mfe: 0n });
  });
});
