import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DrawdownChart } from "./drawdown-chart";

// Research fin-analytics.md: drawdown is the fall from the running peak. Maximum drawdown is the deepest fall, reported in
// currency and as a percent of the peak it fell from. Fixture (minor units): +10000, -5000, +20000, -30000.
// Peaks 0, 10000, 10000, 25000, 25000; falls 0, 0, 5000, 0, 30000. Deepest fall 30000 from a peak of 25000 is 120%.

describe("DrawdownChart (research fin-analytics.md)", () => {
  it("names its region and states the maximum drawdown in currency and percent", () => {
    render(<DrawdownChart netPnlMinor={[10000, -5000, 20000, -30000]} />);
    expect(screen.getByRole("region", { name: "Drawdown" })).toBeTruthy();
    expect(screen.getByText("Maximum drawdown $300.00, 120% of the peak.")).toBeTruthy();
  });

  it("describes the drawn chart with the maximum drawdown", () => {
    render(<DrawdownChart netPnlMinor={[10000, -5000, 20000, -30000]} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Drawdown from the running peak over 4 closed trades. Maximum $300.00.",
    );
  });

  it("lists equity, running peak and drawdown after each trade", () => {
    const { container } = render(<DrawdownChart netPnlMinor={[10000, -5000, 20000, -30000]} />);
    const rows = Array.from(container.querySelectorAll("tbody tr")).map((r) =>
      Array.from(r.querySelectorAll("td")).map((td) => td.textContent),
    );
    expect(rows).toEqual([
      ["$100.00", "$100.00", "$0.00"],
      ["$50.00", "$100.00", "-$50.00"],
      ["$250.00", "$250.00", "$0.00"],
      ["-$50.00", "$250.00", "-$300.00"],
    ]);
  });

  it("states that no percentage exists when no peak is above zero", () => {
    render(<DrawdownChart netPnlMinor={[-5000, -2000]} />);
    expect(
      screen.getByText("Maximum drawdown $70.00 (no running peak above zero, so no percentage)."),
    ).toBeTruthy();
  });

  it("changes its output when the trades change", () => {
    const { rerender } = render(<DrawdownChart netPnlMinor={[10000, -5000, 20000, -30000]} />);
    rerender(<DrawdownChart netPnlMinor={[10000, 10000]} />);
    expect(screen.getByText("Maximum drawdown $0.00, 0% of the peak.")).toBeTruthy();
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<DrawdownChart netPnlMinor={[]} />);
    expect(screen.getByText("No closed trades to chart.")).toBeTruthy();
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<DrawdownChart loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading drawdown…");
    rerender(<DrawdownChart error="Trades unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Trades unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<DrawdownChart />);
    const root = container.querySelector("[data-drawdown-chart-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container drawdown-chart (min-width: 640px)",
    );
  });
});
