import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SAMPLE_TRADES, type Trade } from "../../finance/tradebook";
import { TradebookBlotter } from "./tradebook-blotter";

// TradebookBlotter (research tradebook-blotter.md): exact money per row, an open trade reads "Open", only the rows in
// view are mounted, and selection is per row with a header checkbox for the trades passed in.

function demoTrades(count: number): Trade[] {
  const base = SAMPLE_TRADES[0] as Trade;
  return Array.from({ length: count }, (_, i) => ({
    ...base,
    id: `T-${i + 1}`,
    symbol: `SYM${i % 7}`,
    pnlMinor: BigInt(i * 25),
    tags: [],
  }));
}

const rowOf = (id: string) =>
  screen.getByRole("checkbox", { name: `Select ${id}` }).closest('[role="row"]') as HTMLElement;

describe("TradebookBlotter rows (exact values, open trades)", () => {
  it("writes each trade's cells in column order with exact money", () => {
    render(<TradebookBlotter />);
    expect(
      within(rowOf("T-1001"))
        .getAllByRole("gridcell")
        .map((c) => c.textContent),
    ).toEqual(["", "ACME", "Buy", "2026-12-01", "100", "$12.34", "$45.00", "breakout"]);
  });

  it("shows a negative P&L with a sign and a zero P&L as $0.00", () => {
    render(<TradebookBlotter />);
    expect(within(rowOf("T-1002")).getByText("-$120.50")).toBeTruthy();
    expect(within(rowOf("T-1004")).getByText("$0.00")).toBeTruthy();
  });

  it("an open trade reads Open and a trade without tags reads No tags", () => {
    render(<TradebookBlotter />);
    const open = rowOf("T-1003");
    expect(within(open).getByText("Open")).toBeTruthy();
    expect(within(open).getByText("No tags")).toBeTruthy();
  });

  it("says so when there are no trades", () => {
    render(<TradebookBlotter trades={[]} />);
    expect(screen.getByText("No trades.")).toBeTruthy();
  });
});

describe("TradebookBlotter virtualization (only rows in view are mounted)", () => {
  it("mounts the rows in view plus overscan out of 1000, and names the full row count", () => {
    const { container } = render(
      <TradebookBlotter trades={demoTrades(1000)} viewportHeight={220} />,
    );
    const grid = screen.getByRole("grid", { name: "Tradebook blotter" });
    expect(grid.getAttribute("aria-rowcount")).toBe("1001");
    expect(container.querySelectorAll('[role="row"]')).toHaveLength(7);
    expect(rowOf("T-1").getAttribute("aria-rowindex")).toBe("2");
  });

  it("scrolling mounts the rows that come into view", () => {
    const { container } = render(
      <TradebookBlotter trades={demoTrades(1000)} viewportHeight={220} />,
    );
    const scroller = container.querySelector("[data-blotter-scroll]") as HTMLElement;
    fireEvent.scroll(scroller, { target: { scrollTop: 4400 } });
    expect(screen.queryByRole("checkbox", { name: "Select T-1" })).toBeNull();
    expect(screen.getByRole("checkbox", { name: "Select T-98" })).toBeTruthy();
    expect(container.querySelectorAll('[role="row"]')).toHaveLength(9);
  });
});

describe("TradebookBlotter selection", () => {
  it("a row checkbox selects that trade and reports the ids", () => {
    const onSelectionChange = vi.fn();
    render(<TradebookBlotter onSelectionChange={onSelectionChange} />);
    fireEvent.click(screen.getByRole("checkbox", { name: "Select T-1002" }));
    expect(screen.getByRole("status").textContent).toBe("1 of 5 trades selected.");
    expect(onSelectionChange).toHaveBeenLastCalledWith(["T-1002"]);
  });

  it("the header checkbox selects every trade passed in, and clears them", () => {
    render(<TradebookBlotter />);
    const all = screen.getByRole("checkbox", { name: "Select all trades shown" });
    fireEvent.click(all);
    expect(screen.getByRole("status").textContent).toBe("5 of 5 trades selected.");
    fireEvent.click(all);
    expect(screen.getByRole("status").textContent).toBe("0 of 5 trades selected.");
  });
});

describe("TradebookBlotter frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<TradebookBlotter />);
    const root = container.querySelector("[data-tradebook-blotter-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("tradebook-blotter");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container tradebook-blotter (min-width: 640px)",
    );
  });
});
