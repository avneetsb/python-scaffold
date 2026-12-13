import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OrderBlotter, blotterRows, type BlotterOrder } from "./order-blotter";

// OrderBlotter (research fin-live: FIX OrdStatus): states come from the order state machine, leaves are exact, and an
// impossible fill is marked invalid rather than shown as a negative leaves figure.

const orders: BlotterOrder[] = [
  { id: "A-1", side: "buy", orderQty: 300, cumQty: 100, state: "partially_filled" },
  { id: "A-2", side: "sell", orderQty: 50, cumQty: 50, state: "filled" },
  { id: "A-3", side: "buy", orderQty: 100, cumQty: 0, state: "cancelled" },
  { id: "A-4", side: "buy", orderQty: 100, cumQty: 120, state: "accepted" },
];

describe("blotterRows (exact leaves, open filter)", () => {
  it("leaves are order quantity less filled quantity, exact", () => {
    const rows = blotterRows(orders, false);
    expect(rows[0]).toEqual({
      id: "A-1",
      side: "buy",
      orderQty: 300n,
      cumQty: 100n,
      leavesQty: 200n,
      state: "partially_filled",
      open: true,
    });
    expect(rows[1]?.leavesQty).toBe(0n);
  });

  it("a fill larger than the order is invalid, with no leaves figure", () => {
    expect(blotterRows(orders, false)[3]?.leavesQty).toBeNull();
  });

  it("the open-only filter keeps non-terminal orders and drops filled, canceled and rejected", () => {
    expect(blotterRows(orders, true).map((r) => r.id)).toEqual(["A-1", "A-4"]);
  });
});

describe("OrderBlotter input dependence", () => {
  it("shows the state in words, not as a code", () => {
    render(<OrderBlotter orders={orders} />);
    const row = screen.getByText("A-1").closest("tr") as HTMLElement;
    expect(within(row).getByText("Partially filled")).toBeTruthy();
    const canceled = screen.getByText("A-3").closest("tr") as HTMLElement;
    expect(within(canceled).getByText("Canceled")).toBeTruthy();
  });

  it("writes exact leaves for each order", () => {
    const { container } = render(<OrderBlotter orders={orders} />);
    const row = container.querySelector('[data-order-id="A-1"]') as HTMLElement;
    expect(
      within(row)
        .getAllByRole("cell")
        .map((c) => c.textContent),
    ).toEqual(["A-1", "Buy", "300", "100", "200", "Partially filled"]);
  });

  it("marks an invalid fill in words and in the row attribute", () => {
    const { container } = render(<OrderBlotter orders={orders} />);
    const row = container.querySelector('[data-order-id="A-4"]') as HTMLElement;
    expect(row.getAttribute("data-valid")).toBe("false");
    expect(within(row).getByText("Invalid: fill outside the order quantity")).toBeTruthy();
  });

  it("announces how many orders the filter shows", () => {
    render(<OrderBlotter orders={orders} />);
    expect(screen.getByRole("status").textContent).toBe("Showing 4 of 4 orders.");
    fireEvent.click(screen.getByRole("checkbox", { name: "Open orders only" }));
    expect(screen.getByRole("status").textContent).toBe("Showing 2 of 4 orders.");
  });

  it("says so when no order is open and the filter is on", () => {
    render(<OrderBlotter orders={[orders[1] as BlotterOrder]} openOnly />);
    expect(screen.getByText("No open orders.")).toBeTruthy();
  });

  it("says so when there are no orders", () => {
    render(<OrderBlotter orders={[]} />);
    expect(screen.getByText("No orders.")).toBeTruthy();
  });
});

describe("OrderBlotter frame (labeled filter, container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<OrderBlotter />);
    const root = container.querySelector("[data-order-blotter-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("order-blotter");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container order-blotter (min-width: 640px)",
    );
  });
});
