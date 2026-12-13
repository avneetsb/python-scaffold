import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ParameterSweepHeatmap, type SweepCell } from "./parameter-sweep-heatmap";

// Research fin-backtest-presentation.md: a two-parameter sweep is a heatmap; the best single value is never shown alone;
// the color runs from worst to best through a neutral midpoint; the sign is in the cell label. Fixture (USD minor units):
// fast 5, 10, 15 by slow 20, 30. Results: (5,20) 12000, (5,30) -4000, (10,20) 30000, (10,30) 8000, (15,30) -25000;
// (15,20) has no result. Sorted results -25000, -4000, 8000, 12000, 30000: median 8000.

const cells: SweepCell[] = [
  { x: 5, y: 20, netPnlMinor: 12000 },
  { x: 5, y: 30, netPnlMinor: -4000 },
  { x: 10, y: 20, netPnlMinor: 30000 },
  { x: 10, y: 30, netPnlMinor: 8000 },
  { x: 15, y: 30, netPnlMinor: -25000 },
];

const cellOf = (container: HTMLElement, row: number, col: number) =>
  container.querySelectorAll("tbody tr")[row]?.querySelectorAll("td")[col];

describe("ParameterSweepHeatmap (research fin-backtest-presentation.md)", () => {
  it("names its region and gives the worst, median and best results, never the best alone", () => {
    render(<ParameterSweepHeatmap cells={cells} xParameter="fast" yParameter="slow" />);
    expect(screen.getByRole("region", { name: "Parameter sweep heatmap" })).toBeTruthy();
    expect(
      screen.getByText(
        "5 of 6 combinations have results. Worst -$250.00, median +$80.00, best +$300.00.",
      ),
    ).toBeTruthy();
  });

  it("puts the first parameter on the columns and the second on the rows", () => {
    const { container } = render(
      <ParameterSweepHeatmap cells={cells} xParameter="fast" yParameter="slow" />,
    );
    expect(Array.from(container.querySelectorAll("thead th")).map((th) => th.textContent)).toEqual([
      "slow / fast",
      "5",
      "10",
      "15",
    ]);
    expect(Array.from(container.querySelectorAll("tbody th")).map((th) => th.textContent)).toEqual([
      "20",
      "30",
    ]);
  });

  it("writes the exact signed amount in each cell and leaves a missing combination blank", () => {
    const { container } = render(
      <ParameterSweepHeatmap cells={cells} xParameter="fast" yParameter="slow" />,
    );
    expect(cellOf(container, 0, 0)?.textContent).toBe("+$120.00");
    expect(cellOf(container, 0, 1)?.textContent).toBe("+$300.00");
    expect(cellOf(container, 0, 2)?.getAttribute("data-state")).toBe("empty");
    expect(cellOf(container, 1, 0)?.textContent).toBe("-$40.00");
    expect(cellOf(container, 1, 2)?.textContent).toBe("-$250.00");
  });

  it("scales the strength of each cell from zero to the largest magnitude, with the sign as data", () => {
    const { container } = render(<ParameterSweepHeatmap cells={cells} />);
    // Largest magnitude 30000: 20 + 80 * 30000 / 30000 = 100; 12000 gives 52; 25000 gives 87.
    expect(cellOf(container, 0, 1)?.getAttribute("data-strength")).toBe("100");
    expect(cellOf(container, 0, 0)?.getAttribute("data-strength")).toBe("52");
    expect(cellOf(container, 1, 2)?.getAttribute("data-strength")).toBe("87");
    expect(cellOf(container, 1, 2)?.getAttribute("data-sign")).toBe("-");
    expect(cellOf(container, 0, 1)?.getAttribute("data-sign")).toBe("+");
  });

  it("shows a zero result at the neutral midpoint", () => {
    const { container } = render(
      <ParameterSweepHeatmap cells={[{ x: 1, y: 1, netPnlMinor: 0 }]} />,
    );
    const cell = cellOf(container, 0, 0);
    expect(cell?.textContent).toBe("$0.00");
    expect(cell?.getAttribute("data-sign")).toBe("flat");
    expect(cell?.getAttribute("data-strength")).toBe("0");
  });

  it("names a combination given twice and shows no results", () => {
    const { container } = render(
      <ParameterSweepHeatmap cells={[...cells, { x: 5, y: 20, netPnlMinor: 1 }]} />,
    );
    expect(screen.getByRole("alert").textContent).toContain(
      "combination 5 / 20 appears more than once",
    );
    expect(container.querySelector("table")).toBeNull();
  });

  it("states that there are no combinations to map", () => {
    render(<ParameterSweepHeatmap />);
    expect(screen.getByText("No parameter combinations to map.")).toBeTruthy();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<ParameterSweepHeatmap loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading sweep…");
    rerender(<ParameterSweepHeatmap error="Sweep unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Sweep unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<ParameterSweepHeatmap cells={cells} />);
    const root = container.querySelector("[data-sweep-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("parameter-sweep-heatmap");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container parameter-sweep-heatmap (min-width: 640px)",
    );
  });
});
