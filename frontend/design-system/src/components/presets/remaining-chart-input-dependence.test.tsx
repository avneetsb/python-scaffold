import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CandlestickCharts } from "./candlestick-charts";
import { CashFlowMatrices } from "./cash-flow-matrices";
import { MultiLineCharts } from "./multi-line-charts";
import { OHLCCharts } from "./ohlc-charts";
import { OrderBooks } from "./order-books";
import { ScatterPlots } from "./scatter-plots";
import { StackedAreaCharts } from "./stacked-area-charts";
import { StackedBarCharts } from "./stacked-bar-charts";

// Chart presets that do not use createChartPreset (ADR-0014, tranche 3 and 6): rendered output must change
// when the input changes. Each pair below differs only in its data.

function html(ui: React.ReactElement): string {
  return render(ui).container.innerHTML;
}

describe("remaining chart presets depend on their input", () => {
  it("CandlestickCharts", () => {
    const a = [{ open: 1, high: 3, low: 0, close: 2 }];
    const b = [{ open: 5, high: 9, low: 4, close: 8 }];
    expect(html(<CandlestickCharts rows={a} labels={["Mon"]} />)).not.toBe(
      html(<CandlestickCharts rows={b} labels={["Mon"]} />),
    );
  });

  it("OHLCCharts", () => {
    const a = [{ open: 1, high: 3, low: 0, close: 2 }];
    const b = [{ open: 5, high: 9, low: 4, close: 8 }];
    expect(html(<OHLCCharts rows={a} labels={["Mon"]} />)).not.toBe(
      html(<OHLCCharts rows={b} labels={["Mon"]} />),
    );
  });

  it("ScatterPlots", () => {
    expect(
      html(
        <ScatterPlots
          pairs={[
            { x: 1, y: 2 },
            { x: 3, y: 4 },
          ]}
        />,
      ),
    ).not.toBe(
      html(
        <ScatterPlots
          pairs={[
            { x: 1, y: 9 },
            { x: 3, y: 0 },
          ]}
        />,
      ),
    );
  });

  it("MultiLineCharts", () => {
    const labels = ["Q1", "Q2"];
    expect(
      html(<MultiLineCharts labels={labels} series={[{ name: "A", values: [1, 2] }]} />),
    ).not.toBe(html(<MultiLineCharts labels={labels} series={[{ name: "A", values: [7, 1] }]} />));
  });

  it("StackedAreaCharts", () => {
    const labels = ["Q1", "Q2"];
    expect(
      html(<StackedAreaCharts labels={labels} series={[{ name: "A", values: [1, 2] }]} />),
    ).not.toBe(
      html(<StackedAreaCharts labels={labels} series={[{ name: "A", values: [7, 1] }]} />),
    );
  });

  it("StackedBarCharts", () => {
    const labels = ["Q1", "Q2"];
    expect(
      html(<StackedBarCharts labels={labels} series={[{ name: "A", values: [1, 2] }]} />),
    ).not.toBe(html(<StackedBarCharts labels={labels} series={[{ name: "A", values: [7, 1] }]} />));
  });

  it("CashFlowMatrices", () => {
    const a = [{ period: "Jan", inflowCents: 500, outflowCents: 200 }];
    const b = [{ period: "Jan", inflowCents: 100, outflowCents: 900 }];
    expect(html(<CashFlowMatrices periods={a} />)).not.toBe(html(<CashFlowMatrices periods={b} />));
  });

  it("OrderBooks", () => {
    const a = { bids: [{ price: 10, size: 2 }], asks: [{ price: 11, size: 3 }] };
    const b = { bids: [{ price: 10, size: 7 }], asks: [{ price: 11, size: 1 }] };
    expect(html(<OrderBooks bids={a.bids} asks={a.asks} />)).not.toBe(
      html(<OrderBooks bids={b.bids} asks={b.asks} />),
    );
  });
});
