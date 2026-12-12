import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CandlestickCharts } from "./candlestick-charts";
import { OHLCCharts } from "./ohlc-charts";
import { ScatterPlots } from "./scatter-plots";
import { ohlcRows, scatterPairs } from "./prepare-charts";

function svgLabel(ui: React.ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

describe("ohlcRows validation", () => {
  it("rejects a row whose high is below its open or close, and counts it", () => {
    const out = ohlcRows(
      [
        { open: 10, high: 12, low: 9, close: 11 },
        { open: 10, high: 9, low: 8, close: 9 },
      ],
      ["d1", "d2"],
    );
    expect(out.data).toHaveLength(1);
    expect(out.rejected).toBe(1);
    expect(out.description).toContain("1 periods (1 rejected)");
  });

  it("reports the net move from the first open to the last close", () => {
    const out = ohlcRows(
      [
        { open: 10, high: 12, low: 9, close: 11 },
        { open: 11, high: 15, low: 10, close: 14 },
      ],
      ["d1", "d2"],
    );
    expect(out.description).toContain("net move 4 from first open to last close");
    expect(out.description).toContain("highest high 15 at d2");
  });

  it("reports no valid periods when every row is invalid", () => {
    expect(ohlcRows([{ open: 5, high: 1, low: 0, close: 5 }], []).description).toBe(
      "OHLC with no valid periods (1 rejected).",
    );
  });
});

describe("candlestick and OHLC presets", () => {
  it("describe their validated rows", () => {
    const rows = [{ open: 10, high: 12, low: 9, close: 11 }];
    expect(svgLabel(<CandlestickCharts rows={rows} labels={["d1"]} />)).toContain(
      "OHLC of 1 periods (0 rejected)",
    );
    expect(svgLabel(<OHLCCharts rows={rows} labels={["d1"]} />)).toContain(
      "OHLC of 1 periods (0 rejected)",
    );
  });
});

describe("scatterPairs and ScatterPlots", () => {
  it("states the x and y ranges of its points", () => {
    expect(
      scatterPairs(
        [
          { x: 1, y: 5 },
          { x: 4, y: 2 },
        ],
        [],
      ).description,
    ).toBe("Scatter plot of 2 points: x from 1 to 4, y from 2 to 5.");
  });

  it("depends on its input", () => {
    expect(svgLabel(<ScatterPlots pairs={[{ x: 1, y: 1 }]} />)).not.toBe(
      svgLabel(<ScatterPlots pairs={[{ x: 1, y: 9 }]} />),
    );
  });

  it("states the empty case", () => {
    expect(scatterPairs([], []).description).toBe("Scatter plot with no data.");
  });
});
