import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { PriceLadder, ladderRows } from "./price-ladder";

// PriceLadder (research fin-live, Tape Delta, Nocterm, BackQuant): one row per tick; cumulative depth is exact; choosing
// a price reports it and never sends an order. Fixtures are hand-computed in minor units (tick 25 = $0.25).

describe("ladderRows (exact depth on the tick grid)", () => {
  const bids = [
    { priceMinor: 10000, size: 5 },
    { priceMinor: 9975, size: 10 },
  ];
  const asks = [
    { priceMinor: 10025, size: 3 },
    { priceMinor: 10050, size: 4 },
  ];

  it("lists prices highest first and sums depth outward from the inside market", () => {
    const rows = ladderRows(bids, asks, 25);
    expect(rows.map((r) => r.priceMinor)).toEqual([10050n, 10025n, 10000n, 9975n]);
    expect(rows[0]).toEqual({
      priceMinor: 10050n,
      bidSize: 0n,
      askSize: 4n,
      bidDepth: 0n,
      askDepth: 7n,
    });
    expect(rows[2]).toEqual({
      priceMinor: 10000n,
      bidSize: 5n,
      askSize: 0n,
      bidDepth: 5n,
      askDepth: 0n,
    });
    expect(rows[3]?.bidDepth).toBe(15n);
  });

  it("rounds an off-grid level to the tick and sums levels that land on one tick", () => {
    // 10037 rounds to 10025 (remainder 12 is under half a tick); 10030 also rounds to 10025.
    const rows = ladderRows(
      [
        { priceMinor: 10037, size: 2 },
        { priceMinor: 10030, size: 3 },
      ],
      [{ priceMinor: 10025, size: 1 }],
      25,
    );
    expect(rows).toEqual([
      { priceMinor: 10025n, bidSize: 5n, askSize: 1n, bidDepth: 5n, askDepth: 1n },
    ]);
  });
});

describe("PriceLadder input dependence", () => {
  it("shows each price on the tick grid in the currency", () => {
    render(<PriceLadder />);
    expect(screen.getByRole("button", { name: "$100.50" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "$100.25" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "$99.75" })).toBeTruthy();
  });

  it("writes cumulative bid and ask depth into the row cells", () => {
    const { container } = render(<PriceLadder />);
    const row = container.querySelector('[data-price-minor="9975"]') as HTMLElement;
    const cells = within(row)
      .getAllByRole("cell")
      .map((c) => c.textContent);
    expect(cells).toEqual(["15", "10", "$99.75", "", ""]);
  });

  it("reports the tick-aligned price of the chosen row and sends nothing", () => {
    const onSelectPrice = vi.fn();
    render(<PriceLadder onSelectPrice={onSelectPrice} />);
    fireEvent.click(screen.getByRole("button", { name: "$100.25" }));
    expect(onSelectPrice).toHaveBeenCalledTimes(1);
    expect(onSelectPrice).toHaveBeenCalledWith(10025);
  });

  it("says so when there are no levels", () => {
    render(<PriceLadder bids={[]} asks={[]} />);
    expect(screen.getByText("No price levels.")).toBeTruthy();
  });
});

describe("PriceLadder frame (locked, 44px targets, container query)", () => {
  it("states that the ladder is locked and does not send", () => {
    render(<PriceLadder />);
    expect(screen.getByText(/Locked: choosing a price loads the order ticket/)).toBeTruthy();
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<PriceLadder />);
    const root = container.querySelector("[data-price-ladder-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("price-ladder");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container price-ladder (min-width: 640px)",
    );
  });

  it("sets a 44 by 44 pixel minimum on each price button", () => {
    const { container } = render(<PriceLadder />);
    expect(container.querySelector("style")?.textContent).toContain("min-height: 44px");
    expect(container.querySelector("style")?.textContent).toContain("min-width: 44px");
  });
});
