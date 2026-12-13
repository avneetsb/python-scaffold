import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PerformanceKPIGrid } from "./performance-kpi-grid";

// Research fin-analytics.md and metrics.ts. Fixture (minor units, USD): +10000, -5000, +20000, -30000.
// Net -5000; win rate 2 of 4; expectancy -5000 / 4 = -1250; profit factor 30000 / 35000 = 0.857 (0.86);
// max drawdown 30000 (peak 25000 to -5000).

function valueOf(label: string): string | null | undefined {
  return screen.getByText(label).nextElementSibling?.textContent;
}

describe("PerformanceKPIGrid (research fin-analytics.md)", () => {
  it("names its region and gives each headline statistic exactly", () => {
    render(<PerformanceKPIGrid netPnlMinor={[10000, -5000, 20000, -30000]} />);
    expect(screen.getByRole("region", { name: "Performance KPIs" })).toBeTruthy();
    expect(valueOf("Closed trades")).toBe("4");
    expect(valueOf("Net P&L")).toBe("-$50.00");
    expect(valueOf("Win rate")).toBe("50%");
    expect(valueOf("Expectancy per trade")).toBe("-$12.50");
    expect(valueOf("Profit factor")).toBe("0.86");
    expect(valueOf("Max drawdown")).toBe("$300.00");
  });

  it("changes its figures when the trades change", () => {
    const { rerender } = render(<PerformanceKPIGrid netPnlMinor={[10000, -5000, 20000, -30000]} />);
    rerender(<PerformanceKPIGrid netPnlMinor={[10000, 20000]} />);
    expect(valueOf("Win rate")).toBe("100%");
    expect(valueOf("Profit factor")).toBe("No losing trades");
    expect(valueOf("Expectancy per trade")).toBe("$150.00");
  });

  it("says why a statistic has no value when there are no trades", () => {
    render(<PerformanceKPIGrid netPnlMinor={[]} />);
    expect(valueOf("Win rate")).toBe("No closed trades");
    expect(valueOf("Expectancy per trade")).toBe("No closed trades");
    expect(valueOf("Profit factor")).toBe("No closed trades");
    expect(valueOf("Net P&L")).toBe("$0.00");
  });

  it("announces loading and errors instead of the figures", () => {
    const { rerender } = render(<PerformanceKPIGrid loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading performance KPIs…");
    rerender(<PerformanceKPIGrid error="Trades unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Trades unavailable");
    expect(screen.queryByText("Closed trades")).toBeNull();
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<PerformanceKPIGrid />);
    const root = container.querySelector("[data-kpi-grid-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container performance-kpi-grid (min-width: 640px)",
    );
  });
});
