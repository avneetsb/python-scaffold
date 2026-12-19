import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MultiLineCharts } from "./multi-line-charts";

// Research multi-line-charts.md: the region is named, the drawing is described with its real figures, and the drawing
// depends on the series it is given. Loading and error are announced; no data is an explicit empty state.

const series = [
  { name: "North", values: [12, 18, 9] },
  { name: "South", values: [7, 14, 16] },
];
const labels = ["Q1", "Q2", "Q3"];

describe("MultiLineCharts (research multi-line-charts.md)", () => {
  it("names its region and describes the series with their real figures", () => {
    render(<MultiLineCharts series={series} labels={labels} />);
    expect(screen.getByRole("region", { name: "Multi-line charts" })).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Multi-line chart of 2 series over up to 3 points; largest total is North at 39.",
    );
  });

  it("changes its drawing when its series change", () => {
    const a = render(<MultiLineCharts series={series} labels={labels} />).container.innerHTML;
    const b = render(
      <MultiLineCharts series={[{ name: "North", values: [1, 2, 3] }]} labels={labels} />,
    ).container.innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<MultiLineCharts series={[]} />);
    expect(container.textContent).toContain("No data to chart.");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<MultiLineCharts series={series} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading multi-line charts…");
    rerender(<MultiLineCharts series={series} error="Data unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<MultiLineCharts series={series} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container multi-line-charts (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
