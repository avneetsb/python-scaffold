import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ParallelCoordinates, parallelSummary } from "./parallel-coordinates";

// Parallel-coordinates preset (ADR-0014, tranche 3): exact summary output, and output that depends on input.

function svgLabel(ui: React.ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

const axes = ["Speed", "Power", "Range"];
const rows = [
  { label: "A", values: [1, 10, 3] },
  { label: "B", values: [3, 20, 5] },
];

describe("parallelSummary", () => {
  it("reports row and axis counts and the axis with the highest mean", () => {
    expect(parallelSummary(axes, rows)).toEqual({
      rowCount: 2,
      axisCount: 3,
      highestMeanAxis: { axis: "Power", mean: 15 },
    });
  });

  it("drops rows missing a finite value on any axis", () => {
    const summary = parallelSummary(axes, [...rows, { label: "C", values: [1, Number.NaN, 2] }]);
    expect(summary.rowCount).toBe(2);
  });

  it("returns an empty summary for no rows", () => {
    expect(parallelSummary(axes, [])).toEqual({ rowCount: 0, axisCount: 3, highestMeanAxis: null });
  });
});

describe("ParallelCoordinates", () => {
  it("describes the rows, axes and highest mean", () => {
    expect(svgLabel(<ParallelCoordinates axes={axes} rows={rows} />)).toBe(
      "Parallel coordinates of 2 rows across 3 axes; highest mean is Power at 15.00.",
    );
  });

  it("depends on its input", () => {
    expect(svgLabel(<ParallelCoordinates axes={axes} rows={rows} />)).not.toBe(
      svgLabel(<ParallelCoordinates axes={axes} rows={[{ label: "Z", values: [1, 2, 3] }]} />),
    );
  });

  it("draws one polyline per valid row", () => {
    const { container } = render(<ParallelCoordinates axes={axes} rows={rows} />);
    expect(container.querySelectorAll("polyline")).toHaveLength(2);
  });

  it("shows an explicit empty state when there is no data", () => {
    const { container } = render(<ParallelCoordinates axes={axes} rows={[]} />);
    expect(container.textContent).toContain("No data to chart.");
  });
});

describe("ParallelCoordinates container and states (research parallel-coordinates.md)", () => {
  it("names its region and emits its md container rule", () => {
    const { container } = render(
      <ParallelCoordinates axes={["Cost", "Speed"]} rows={[{ label: "A", values: [1, 2] }]} />,
    );
    expect(screen.getByRole("region", { name: "Parallel coordinates" })).toBeTruthy();
    expect(container.querySelector("style")?.textContent).toContain(
      "@container parallel-coordinates (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(
      <ParallelCoordinates
        axes={["Cost", "Speed"]}
        rows={[{ label: "A", values: [1, 2] }]}
        loading
      />,
    );
    expect(screen.getByRole("status").textContent).toBe("Loading parallel coordinates…");
    rerender(
      <ParallelCoordinates
        axes={["Cost", "Speed"]}
        rows={[{ label: "A", values: [1, 2] }]}
        error="Data unavailable"
      />,
    );
    expect(screen.getByRole("alert").textContent).toBe("Data unavailable");
  });
});
