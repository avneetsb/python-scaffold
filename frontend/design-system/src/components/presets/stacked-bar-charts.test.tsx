import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StackedBarCharts } from "./stacked-bar-charts";

// Research stacked-bar-charts.md: the region is named, the drawing is described with its real figures, and the drawing
// depends on the series it is given. Loading and error are announced; no data is an explicit empty state.

const series = [
  { name: "North", values: [12, 18, 9] },
  { name: "South", values: [7, 14, 16] },
];
const labels = ["Q1", "Q2", "Q3"];

describe("StackedBarCharts (research stacked-bar-charts.md)", () => {
  it("names its region and describes the series with their real figures", () => {
    render(<StackedBarCharts series={series} labels={labels} />);
    expect(screen.getByRole("region", { name: "Stacked bar charts" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Stacked bar chart of 2 series over 3 points; largest combined total is 32 at Q2.",
    );
  });

  it("changes its drawing when its series change", () => {
    const a = render(<StackedBarCharts series={series} labels={labels} />).container.innerHTML;
    const b = render(
      <StackedBarCharts series={[{ name: "North", values: [1, 2, 3] }]} labels={labels} />,
    ).container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<StackedBarCharts series={[]} />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<StackedBarCharts series={series} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading stacked bar charts…");
    rerender(<StackedBarCharts series={series} error="Data unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<StackedBarCharts series={series} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container stacked-bar-charts (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
