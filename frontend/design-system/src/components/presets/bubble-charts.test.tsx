import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BubbleCharts, bubbleSummary } from "./bubble-charts";

// Bubble preset (ADR-0014, tranche 3): exact summary output, and output that depends on the input.

function svgLabel(ui: React.ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

const sample = [
  { label: "A", x: 1, y: 1, size: 2 },
  { label: "B", x: 3, y: 5, size: 6 },
];

describe("bubbleSummary", () => {
  it("finds the largest bubble and the size-weighted centre", () => {
    expect(bubbleSummary(sample)).toEqual({
      count: 2,
      largest: { label: "B", x: 3, y: 5, size: 6 },
      centre: { x: 2.5, y: 4 },
    });
  });

  it("ignores bubbles with non-positive or non-finite sizes", () => {
    const summary = bubbleSummary([
      ...sample,
      { label: "C", x: 9, y: 9, size: 0 },
      { label: "D", x: 0, y: 0, size: Number.NaN },
    ]);
    expect(summary.count).toBe(2);
    expect(summary.largest?.label).toBe("B");
  });

  it("returns an empty summary for no data", () => {
    expect(bubbleSummary([])).toEqual({ count: 0, largest: null, centre: null });
  });
});

describe("BubbleCharts", () => {
  it("describes the largest bubble and the centre", () => {
    expect(svgLabel(<BubbleCharts points={sample} />)).toBe(
      "Bubble chart of 2 bubbles; largest is B (size 6); centre at (2.50, 4.00).",
    );
  });

  it("depends on its input", () => {
    expect(svgLabel(<BubbleCharts points={sample} />)).not.toBe(
      svgLabel(<BubbleCharts points={[{ label: "Z", x: 0, y: 0, size: 1 }]} />),
    );
  });

  it("draws one circle per valid bubble, sized by area", () => {
    const { container } = render(<BubbleCharts points={sample} />);
    const radii = Array.from(container.querySelectorAll("circle")).map((c) =>
      Number(c.getAttribute("r")),
    );
    expect(radii).toHaveLength(2);
    expect(radii[1] ?? 0).toBeGreaterThan(radii[0] ?? 0);
  });

  it("shows an explicit empty state when there is no data", () => {
    const { container } = render(<BubbleCharts points={[]} />);
    expect(container.textContent).toContain("No data to chart.");
  });
});

describe("BubbleCharts frame (research bubble-charts.md)", () => {
  it("names its region and states loading, error and the empty state", () => {
    const { rerender } = render(<BubbleCharts points={sample} loading />);
    expect(screen.getByRole("region", { name: "Bubble charts" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Loading bubble charts…");
    rerender(<BubbleCharts points={sample} error="Bubbles unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Bubbles unavailable");
    rerender(<BubbleCharts points={[]} />);
    expect(screen.getByText("No data to chart.")).toBeTruthy();
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<BubbleCharts points={sample} />);
    expect(container.querySelector("style")?.textContent).toContain(
      "@container bubble-charts (min-width: 640px)",
    );
    const root = container.querySelector("[data-chart-frame]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
