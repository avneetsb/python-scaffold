import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TransactionFeeds } from "./transaction-feeds";

// TransactionFeeds (research transaction-feeds.md): the balance after each movement follows the opening balance and
// the movements, in currency format.

describe("TransactionFeeds input dependence", () => {
  it("shows the balance after each movement in currency", () => {
    render(
      <TransactionFeeds
        opening={10000}
        transactions={[
          { id: "t1", amountCents: -2500 },
          { id: "t2", amountCents: 4000 },
        ]}
      />,
    );
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual(["t1: $75.00", "t2: $115.00"]);
  });

  it("changes its output when the movements change", () => {
    const { container, rerender } = render(
      <TransactionFeeds transactions={[{ id: "a", amountCents: 100 }]} />,
    );
    const first = container.querySelector("[data-balance]")?.getAttribute("data-balance");
    rerender(<TransactionFeeds transactions={[{ id: "a", amountCents: 250 }]} />);
    const second = container.querySelector("[data-balance]")?.getAttribute("data-balance");
    expect(first).toBe("10100");
    expect(second).toBe("10250");
  });
});

describe("TransactionFeeds frame (research transaction-feeds.md)", () => {
  it("names its region by the label", () => {
    render(<TransactionFeeds label="Transactions" />);
    expect(screen.getByRole("region", { name: "Transactions" })).toBeTruthy();
  });

  it("states the empty, loading and error cases", () => {
    const { rerender } = render(<TransactionFeeds transactions={[]} />);
    expect(screen.getByText("No transactions in this period.")).toBeTruthy();
    rerender(<TransactionFeeds loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading transactions…");
    rerender(<TransactionFeeds error="Ledger unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Ledger unavailable");
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<TransactionFeeds />);
    const root = container.querySelector("[data-transaction-feeds-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("transaction-feeds");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container transaction-feeds (min-width: 640px)",
    );
  });
});
