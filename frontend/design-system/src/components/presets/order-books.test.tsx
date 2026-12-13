import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OrderBooks } from "./order-books";

// Research order-books.md: the book is a named region, each side lists cumulative depth, the depth depends on the
// levels given, and an empty book, loading and errors are each stated. Sides sit side by side from md up.

const bids = [
  { price: 99.5, size: 4 },
  { price: 99, size: 6 },
];
const asks = [{ price: 100, size: 3 }];

describe("OrderBooks (research order-books.md)", () => {
  it("names the book region and lists each side with its cumulative depth", () => {
    render(<OrderBooks bids={bids} asks={asks} />);
    expect(screen.getByRole("region", { name: "Order book" })).toBeTruthy();
    expect(
      screen
        .getByRole("list", { name: "Bids" })
        .querySelectorAll("li")[1]
        ?.getAttribute("data-total"),
    ).toBe("10");
    expect(screen.getByRole("list", { name: "Asks" }).textContent).toBe("100 × 3 (total 3)");
  });

  it("changes its output when the levels change", () => {
    const a = render(<OrderBooks bids={bids} asks={asks} />).container.innerHTML;
    const b = render(<OrderBooks bids={[{ price: 99, size: 1 }]} asks={asks} />).container
      .innerHTML;
    expect(a).not.toBe(b);
  });

  it("states the empty state when neither side has levels", () => {
    render(<OrderBooks bids={[]} asks={[]} />);
    expect(screen.getByText("No orders in the book.")).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Bids" })).toBeNull();
  });

  it("announces loading and errors, and lays the sides out with a md container rule", () => {
    const { container, rerender } = render(<OrderBooks bids={bids} asks={asks} loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading order book…");
    rerender(<OrderBooks bids={bids} asks={asks} error="Book unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Book unavailable");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container order-books (min-width: 640px)",
    );
  });
});
