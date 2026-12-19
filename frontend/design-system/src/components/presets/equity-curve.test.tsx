import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EquityCurve } from "./equity-curve";

// Research fin-analytics.md: the curve is the realized account balance of closed trades, starting at zero, and it moves
// only on closes. Fixture (minor units, USD): +10000, -5000, +20000, -30000 gives equity 0, 10000, 5000, 25000, -5000.

describe("EquityCurve (research fin-analytics.md)", () => {
  it("names its region and states the exact realized equity and peak", () => {
    render(<EquityCurve netPnlMinor={[10000, -5000, 20000, -30000]} />);
    expect(screen.getByRole("region", { name: "Equity curve" })).toBeTruthy();
    expect(
      screen.getByText("Realized equity -$50.00 after 4 closed trades. Peak $250.00."),
    ).toBeTruthy();
  });

  it("describes the drawn chart with its end value and labels it as realized", () => {
    render(<EquityCurve netPnlMinor={[10000, -5000, 20000, -30000]} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Equity curve of 4 closed trades, ending at -$50.00. Realized P&L only.",
    );
  });

  it("lists the equity after each closed trade in the table alternative", () => {
    const { container } = render(<EquityCurve netPnlMinor={[10000, -5000, 20000, -30000]} />);
    const rows = Array.from(container.querySelectorAll("tbody tr"));
    expect(rows.map((r) => r.querySelector("td:last-child")?.textContent)).toEqual([
      "$100.00",
      "$50.00",
      "$250.00",
      "-$50.00",
    ]);
  });

  it("changes its output when the trades change", () => {
    const { rerender } = render(<EquityCurve netPnlMinor={[10000, -5000, 20000, -30000]} />);
    rerender(<EquityCurve netPnlMinor={[10000]} />);
    expect(
      screen.getByText("Realized equity $100.00 after 1 closed trade. Peak $100.00."),
    ).toBeTruthy();
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<EquityCurve netPnlMinor={[]} />);
    expect(screen.getByText("No closed trades to chart.")).toBeTruthy();
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<EquityCurve loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading equity curve…");
    rerender(<EquityCurve error="Trades unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Trades unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<EquityCurve />);
    const root = container.querySelector("[data-equity-curve-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container equity-curve (min-width: 640px)",
    );
  });
});
