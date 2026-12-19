import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MultiLineCharts } from "./multi-line-charts";
import { Sparklines } from "./sparklines";
import { StackedAreaCharts } from "./stacked-area-charts";
import { StackedBarCharts } from "./stacked-bar-charts";
import { multiSeries, stacked } from "./prepare";

// Tranche 3 series charts (ADR-0014): each asserts the figures the contract computes from the input.

function svgLabel(ui: React.ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

describe("Sparklines", () => {
  it("describes the first, last and net change of its values", () => {
    expect(svgLabel(<Sparklines values={[2, 5, 9]} />)).toContain(
      "Sparkline of 3 values: first 2, last 9, change +7.",
    );
  });

  it("shows a negative change without a plus sign", () => {
    expect(svgLabel(<Sparklines values={[9, 4]} />)).toContain("change -5.");
  });

  it("depends on its input", () => {
    expect(svgLabel(<Sparklines values={[1, 2]} />)).not.toBe(
      svgLabel(<Sparklines values={[1, 20]} />),
    );
  });
});

describe("MultiLineCharts", () => {
  it("names the series with the largest total", () => {
    expect(
      svgLabel(
        <MultiLineCharts
          series={[
            { name: "A", values: [1, 2] },
            { name: "B", values: [5, 6] },
          ]}
          labels={["Jan", "Feb"]}
        />,
      ),
    ).toContain("Multi-line chart of 2 series over up to 2 points; largest total is B at 11.");
  });

  it("states the empty case", () => {
    const { container } = render(<MultiLineCharts />);
    expect(container.querySelector(".ds-surface__empty")?.textContent).toBe("No data to chart.");
  });
});

describe("StackedAreaCharts and StackedBarCharts", () => {
  const input = {
    series: [
      { name: "A", values: [1, 2] },
      { name: "B", values: [3, 4] },
    ],
    labels: ["Jan", "Feb"],
  };

  it("names the largest combined point of a stacked area chart", () => {
    expect(svgLabel(<StackedAreaCharts series={input.series} labels={input.labels} />)).toContain(
      "Stacked area chart of 2 series over 2 points; largest combined total is 6 at Feb.",
    );
  });

  it("names the largest combined point of a stacked bar chart", () => {
    expect(svgLabel(<StackedBarCharts series={input.series} labels={input.labels} />)).toContain(
      "Stacked bar chart of 2 series over 2 points; largest combined total is 6 at Feb.",
    );
  });

  it("computes combined totals from the values, not from the series count", () => {
    const a = stacked("X")(
      [
        { name: "A", values: [10, 0] },
        { name: "B", values: [1, 0] },
      ],
      ["p", "q"],
    );
    expect(a.description).toContain("largest combined total is 11 at p.");
  });
});

describe("pure series contracts", () => {
  it("multiSeries returns no series for empty input", () => {
    expect(multiSeries("Line")([], [])).toEqual({ series: [], description: "Line with no data." });
  });

  it("multiSeries drops empty series from the drawing", () => {
    const out = multiSeries("Line")(
      [
        { name: "Empty", values: [] },
        { name: "Full", values: [4] },
      ],
      [],
    );
    expect(out.series.map((s) => s.name)).toEqual(["Full"]);
  });
});
