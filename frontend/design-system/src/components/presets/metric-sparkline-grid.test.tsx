import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { metricSummary, MetricSparklineGrid, moveWords } from "./metric-sparkline-grid";

// Research fin-compare-extra.md and fin-compare.md: metrics sit side by side, one sparkline each, with the figures in
// text. Fixture: Sharpe-like integers [1, 2, 4] move up 3 from first 1 and end at 4; [7, 5, 7] end where they started.

describe("moveWords and metricSummary (research fin-compare-extra.md)", () => {
  it("states the move from the first value to the last, in words with the exact figure", () => {
    expect(moveWords([1, 2, 4])).toBe("up 3 from first 1");
    expect(moveWords([9, 6, 3])).toBe("down 6 from first 9");
    expect(moveWords([7, 5, 7])).toBe("unchanged from first 7");
    expect(moveWords([])).toBe("no values");
  });

  it("describes a sparkline with its point count, latest value and move", () => {
    expect(metricSummary({ name: "Sharpe", values: [1, 2, 4] })).toBe(
      "Sharpe: 3 points, latest 4, up 3 from first 1.",
    );
    expect(metricSummary({ name: "Trades", values: [] })).toBe("Trades: no values.");
  });
});

describe("MetricSparklineGrid (research fin-compare-extra.md)", () => {
  it("renders one labelled sparkline per metric with the exact text", () => {
    render(
      <MetricSparklineGrid
        metrics={[
          { name: "Sharpe", values: [1, 2, 4] },
          { name: "Trades", values: [7, 5, 7] },
        ]}
      />,
    );
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(
      screen.getByRole("img", { name: "Sharpe: 3 points, latest 4, up 3 from first 1." }),
    ).toBeTruthy();
    expect(
      screen.getByRole("img", { name: "Trades: 3 points, latest 7, unchanged from first 7." }),
    ).toBeTruthy();
    expect(screen.getByText("Sharpe: 4")).toBeTruthy();
    expect(screen.getByText("up 3 from first 1")).toBeTruthy();
  });

  it("draws each sparkline path from the values", () => {
    const { container } = render(
      <MetricSparklineGrid metrics={[{ name: "Sharpe", values: [1, 2, 4] }]} />,
    );
    const path = container.querySelector("path")?.getAttribute("d") ?? "";
    expect(path.startsWith("M")).toBe(true);
    expect(path.split("L")).toHaveLength(3);
  });

  it("names its region and emits its md container rule and containerType", () => {
    const { container } = render(<MetricSparklineGrid />);
    expect(screen.getByRole("region", { name: "Metric sparkline grid" })).toBeTruthy();
    expect(container.querySelector("style")?.textContent).toContain(
      "@container metric-sparkline-grid (min-width: 640px)",
    );
    const root = container.querySelector("[data-metric-sparkline-grid-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("metric-sparkline-grid");
  });
});
