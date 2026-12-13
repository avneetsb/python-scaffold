import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ExpectancyTable } from "./expectancy-table";

// Research fin-analytics.md and metrics.ts. Fixture (minor units, USD): +10000, -5000, +20000, -30000.
// Winners 2 averaging 15000; losers 2 averaging -17500; win rate 50%; win to loss ratio 15000 / 17500 = 0.857 (0.86);
// expectancy (-5000 / 4) = -1250. Check: 0.5 x 15000 + 0.5 x -17500 = -1250.

function valueOf(label: string): string | null | undefined {
  return screen.getByText(label).nextElementSibling?.textContent;
}

describe("ExpectancyTable (research fin-analytics.md)", () => {
  it("names its region and gives each component and the expectancy exactly", () => {
    render(<ExpectancyTable netPnlMinor={[10000, -5000, 20000, -30000]} />);
    expect(screen.getByRole("region", { name: "Expectancy" })).toBeTruthy();
    expect(valueOf("Closed trades")).toBe("4");
    expect(valueOf("Winners")).toBe("2");
    expect(valueOf("Losers")).toBe("2");
    expect(valueOf("Win rate")).toBe("50%");
    expect(valueOf("Average win")).toBe("$150.00");
    expect(valueOf("Average loss")).toBe("-$175.00");
    expect(valueOf("Win to loss ratio")).toBe("0.86");
    expect(valueOf("Expectancy per trade")).toBe("-$12.50");
  });

  it("states the expectancy identity in words", () => {
    render(<ExpectancyTable netPnlMinor={[10000, -5000, 20000, -30000]} />);
    expect(
      screen.getByText(
        "Expectancy = win rate × average win + loss rate × average loss, where the average loss is a negative amount.",
      ),
    ).toBeTruthy();
  });

  it("says when there are no losing trades instead of a ratio", () => {
    render(<ExpectancyTable netPnlMinor={[10000, 20000]} />);
    expect(valueOf("Average loss")).toBe("No losing trades");
    expect(valueOf("Win to loss ratio")).toBe("—");
    expect(valueOf("Expectancy per trade")).toBe("$150.00");
  });

  it("changes its table when a trade changes", () => {
    const { container, rerender } = render(<ExpectancyTable netPnlMinor={[10000, -5000]} />);
    const before = container.innerHTML;
    rerender(<ExpectancyTable netPnlMinor={[10000, -5000, 20000]} />);
    expect(container.innerHTML).not.toBe(before);
    expect(valueOf("Closed trades")).toBe("3");
  });

  it("states the empty state and draws no table", () => {
    const { container } = render(<ExpectancyTable netPnlMinor={[]} />);
    expect(screen.getByText("No closed trades to build an expectancy table.")).toBeTruthy();
    expect(container.querySelector("table")).toBeNull();
  });

  it("announces loading and errors in their own live regions", () => {
    const { rerender } = render(<ExpectancyTable loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading expectancy…");
    rerender(<ExpectancyTable error="Trades unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Trades unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<ExpectancyTable />);
    const root = container.querySelector("[data-expectancy-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container expectancy-table (min-width: 640px)",
    );
  });
});
