import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GroupedBarCharts } from "./grouped-bar-charts";

const series = [
  { name: "North", values: [12, 18, 9] },
  { name: "South", values: [7, 14, 16] },
];
const labels = ["Q1", "Q2", "Q3"];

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

describe("GroupedBarCharts frame (research grouped-bar-charts.md)", () => {
  it("names its region and describes the series with their real figures", () => {
    render(<GroupedBarCharts series={series} labels={labels} />);
    expect(screen.getByRole("region", { name: "Grouped bar charts" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Grouped bar chart of 2 series over up to 3 points; largest total is North at 39.",
    );
  });

  it("changes its drawing when its series change", () => {
    const a = render(<GroupedBarCharts series={series} labels={labels} />).container.innerHTML;
    const b = render(
      <GroupedBarCharts series={[{ name: "North", values: [1, 2, 3] }]} labels={labels} />,
    ).container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<GroupedBarCharts series={[]} />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<GroupedBarCharts series={series} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading grouped bar charts…");
    rerender(<GroupedBarCharts series={series} error="Data unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<GroupedBarCharts series={series} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container grouped-bar-charts (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
