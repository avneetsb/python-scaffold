import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { excursions } from "../../finance/metrics";
import { MAEMFEScatter } from "./mae-mfe-scatter";

// Research fin-analytics.md and metrics.ts: MAE and MFE are non-negative magnitudes. Trade one is computed from its price
// path by the metrics library (long, entry 10000, path 9000, 12000, 10500): MAE 1000, MFE 2000.

const fromPath = excursions(10000n, [9000n, 12000n, 10500n], "long");
const trades = [
  { maeMinor: Number(fromPath.mae), mfeMinor: Number(fromPath.mfe), netPnlMinor: 500 },
  { maeMinor: 5000, mfeMinor: 3000, netPnlMinor: -4000 },
];

describe("MAEMFEScatter (research fin-analytics.md)", () => {
  it("names its region and states the trade counts and exact average excursions", () => {
    render(<MAEMFEScatter trades={trades} />);
    expect(screen.getByRole("region", { name: "MAE and MFE" })).toBeTruthy();
    expect(
      screen.getByText(
        "2 closed trades: 1 winner and 1 loser. Average MAE $30.00, average MFE $25.00.",
      ),
    ).toBeTruthy();
  });

  it("plots one point per trade and marks the outcome in the table, not only by color", () => {
    const { container } = render(<MAEMFEScatter trades={trades} />);
    const points = Array.from(container.querySelectorAll("circle")).map((c) =>
      c.getAttribute("data-outcome"),
    );
    expect(points).toEqual(["winner", "loser"]);
    const outcomes = Array.from(container.querySelectorAll("tbody tr")).map(
      (r) => r.querySelector("td:last-child")?.textContent,
    );
    expect(outcomes).toEqual(["Winner", "Loser"]);
  });

  it("changes its points when a trade changes", () => {
    const { container, rerender } = render(<MAEMFEScatter trades={trades} />);
    const before = container.innerHTML;
    rerender(<MAEMFEScatter trades={[{ maeMinor: 100, mfeMinor: 9000, netPnlMinor: 9000 }]} />);
    expect(container.innerHTML).not.toBe(before);
    expect(
      screen.getByText(
        "1 closed trade: 1 winner and 0 losers. Average MAE $1.00, average MFE $90.00.",
      ),
    ).toBeTruthy();
  });

  it("states the empty state and draws nothing", () => {
    const { container } = render(<MAEMFEScatter trades={[]} />);
    expect(screen.getByText("No closed trades to plot.")).toBeTruthy();
    expect(container.querySelector("svg")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<MAEMFEScatter loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading MAE and MFE…");
    rerender(<MAEMFEScatter error="Trades unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Trades unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<MAEMFEScatter trades={trades} />);
    const root = container.querySelector("[data-mae-mfe-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container mae-mfe-scatter (min-width: 640px)",
    );
  });
});
