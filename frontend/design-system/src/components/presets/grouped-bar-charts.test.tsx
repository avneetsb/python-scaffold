import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GroupedBarCharts } from "./grouped-bar-charts";

// Grouped bar preset (ADR-0014, tranche 3): the description is computed from the input, and the
// rendered chart changes with it.

function svgLabel(ui: React.ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

describe("GroupedBarCharts", () => {
  it("names the series count, the point count and the largest total", () => {
    expect(
      svgLabel(
        <GroupedBarCharts
          labels={["Q1", "Q2", "Q3"]}
          series={[
            { name: "North", values: [12, 18, 9] },
            { name: "South", values: [7, 14, 16] },
          ]}
        />,
      ),
    ).toContain("Grouped bar chart of 2 series over up to 3 points; largest total is North at 39.");
  });

  it("depends on its input", () => {
    const north = svgLabel(<GroupedBarCharts series={[{ name: "North", values: [1, 2] }]} />);
    const south = svgLabel(<GroupedBarCharts series={[{ name: "South", values: [1, 20] }]} />);
    expect(north).not.toBe(south);
    expect(south).toContain("largest total is South at 21");
  });

  it("shows an explicit empty state when there is no data", () => {
    const { container } = render(<GroupedBarCharts series={[]} />);
    expect(container.textContent).toContain("No data to chart.");
  });
});
