import { describe, expect, it } from "vitest";

import {
  barTitle,
  describeBars,
  fixed2,
  isValidBar,
  niceAxis,
  rejectedMessage,
  seriesPath,
  validBars,
  type LiveBar,
} from "./chart-plot";

// Shared plot helpers for the live charting family (research live-candlestick-chart.md): validation is exact, and the
// descriptions carry the exact figures. The fixture is three bars in minor units with USD exponent 2.

const sample: LiveBar[] = [
  { label: "09:30", open: 10000, high: 10100, low: 9950, close: 10050, volume: 500 },
  { label: "09:31", open: 10050, high: 10120, low: 10000, close: 10010, volume: 300 },
  { label: "09:32", open: 10010, high: 10080, low: 9990, close: 10070, volume: 400 },
];

describe("isValidBar and validBars", () => {
  it("rejects a high below the open, a fractional price, and a negative volume", () => {
    const badHigh = { ...sample[0]!, high: 10000 };
    const fraction = { ...sample[0]!, close: 10050.5 };
    const negativeVolume = { ...sample[0]!, volume: -1 };
    expect(isValidBar(badHigh)).toBe(false);
    expect(isValidBar(fraction)).toBe(false);
    expect(isValidBar(negativeVolume)).toBe(false);
    expect(validBars([...sample, badHigh])).toEqual({ valid: sample, rejected: 1 });
  });
});

describe("describeBars (exact figures)", () => {
  it("states the count, the net move from first open to last close, and the extremes with labels", () => {
    expect(describeBars("Live candlestick chart", sample, 0, "USD")).toBe(
      "Live candlestick chart of 3 bars (0 rejected): net move 0.70 from first open to last close; highest high 101.20 at 09:31; lowest low 99.50 at 09:30.",
    );
  });

  it("says when there are no valid bars", () => {
    expect(describeBars("Live OHLC bar chart", [], 2, "USD")).toBe(
      "Live OHLC bar chart with no valid bars.",
    );
  });
});

describe("barTitle", () => {
  it("names the direction in words with the four exact prices", () => {
    expect(barTitle(sample[1]!, "down", "USD")).toBe(
      "09:31, down: open 100.50, high 101.20, low 100.00, close 100.10",
    );
  });
});

describe("niceAxis", () => {
  it("places round ticks inside the range and widens a flat range by one unit", () => {
    const axis = niceAxis(10, 30);
    expect(axis.ticks).toEqual([10, 15, 20, 25, 30]);
    expect(niceAxis(7, 7).y.domainMax).toBe(8);
  });
});

describe("seriesPath", () => {
  it("starts a new move after a gap, so a missing value breaks the line", () => {
    const axis = niceAxis(0, 4);
    const path = seriesPath([1, null, 3], 3, axis.y);
    expect(path.split("M")).toHaveLength(3);
    expect(path).not.toContain("L");
  });

  it("is empty when no value is defined", () => {
    expect(seriesPath([null, null], 2, niceAxis(0, 1).y)).toBe("");
  });
});

describe("fixed2", () => {
  it("rounds to two places and never prints a negative zero", () => {
    expect(fixed2(70.456)).toBe("70.46");
    expect(fixed2(-0.001)).toBe("0.00");
  });
});

describe("rejectedMessage", () => {
  it("is set only when every bar was rejected", () => {
    expect(rejectedMessage([], 2)).toBe(
      "All 2 bars were rejected: prices and volume must be whole numbers, high must be at least open and close, and low at most open and close.",
    );
    expect(rejectedMessage(sample, 2)).toBeUndefined();
  });
});
