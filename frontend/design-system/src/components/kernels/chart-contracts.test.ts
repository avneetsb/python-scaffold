import { describe, expect, it } from "vitest";
import {
  describeSeries,
  funnelRates,
  gaugePercent,
  histogramBins,
  summarize,
} from "./chart-contracts";

describe("summarize", () => {
  it("returns exact figures for a series", () => {
    expect(summarize([3, 9, 4])).toEqual({
      count: 3,
      total: 16,
      min: 3,
      max: 9,
      mean: 16 / 3,
      maxIndex: 1,
    });
  });

  it("returns zeros and maxIndex -1 for empty input", () => {
    expect(summarize([])).toEqual({ count: 0, total: 0, min: 0, max: 0, mean: 0, maxIndex: -1 });
  });

  it("ignores non-finite values", () => {
    expect(summarize([2, Number.NaN, 5]).total).toBe(7);
  });

  it("keeps the first position when values tie for the largest", () => {
    expect(summarize([5, 5, 1]).maxIndex).toBe(0);
  });
});

describe("describeSeries", () => {
  it("names the largest value's label", () => {
    expect(describeSeries("Column chart", [3, 9, 4], ["Jan", "Feb", "Mar"])).toBe(
      "Column chart of 3 values: total 16, largest 9 at Feb.",
    );
  });

  it("falls back to a position when no label is given", () => {
    expect(describeSeries("Bar chart", [1, 7])).toBe(
      "Bar chart of 2 values: total 8, largest 7 at position 2.",
    );
  });

  it("changes when the input changes", () => {
    expect(describeSeries("Line chart", [1, 2])).not.toBe(describeSeries("Line chart", [5, 2]));
  });

  it("states the empty case plainly", () => {
    expect(describeSeries("Pie chart", [])).toBe("Pie chart with no data.");
  });
});

describe("histogramBins", () => {
  it("places values into equal-width bins with the top edge in the last bin", () => {
    // range 0..10, 2 bins of width 5: 0,1,4 -> bin 0 ; 5,9,10 -> bin 1
    expect(histogramBins([0, 1, 4, 5, 9, 10], 2)).toEqual([3, 3]);
  });

  it("returns an empty histogram of the requested width for no data", () => {
    expect(histogramBins([], 3)).toEqual([0, 0, 0]);
  });

  it("puts every value in the first bin when all values are equal", () => {
    expect(histogramBins([4, 4, 4], 3)).toEqual([3, 0, 0]);
  });

  it("depends on the input: a different sample gives different counts", () => {
    expect(histogramBins([0, 1, 2, 3], 2)).not.toEqual(histogramBins([0, 0, 0, 10], 2));
  });
});

describe("funnelRates", () => {
  it("computes percentages of the first stage and of the previous stage", () => {
    expect(funnelRates([200, 100, 50])).toEqual({
      ofFirst: [100, 50, 25],
      ofPrevious: [100, 50, 50],
    });
  });

  it("rounds to one decimal place", () => {
    expect(funnelRates([3, 1]).ofFirst).toEqual([100, 33.3]);
  });

  it("returns zeros, not NaN, when the first stage is zero", () => {
    expect(funnelRates([0, 5])).toEqual({ ofFirst: [0, 0], ofPrevious: [100, 0] });
  });
});

describe("gaugePercent", () => {
  it("expresses a value as a percentage of its range", () => {
    expect(gaugePercent(25, 0, 200)).toBe(12.5);
  });

  it("clamps values outside the range", () => {
    expect(gaugePercent(-10, 0, 100)).toBe(0);
    expect(gaugePercent(250, 0, 100)).toBe(100);
  });

  it("returns 0 for an invalid range or a non-finite value", () => {
    expect(gaugePercent(5, 10, 10)).toBe(0);
    expect(gaugePercent(Number.NaN, 0, 100)).toBe(0);
  });
});
