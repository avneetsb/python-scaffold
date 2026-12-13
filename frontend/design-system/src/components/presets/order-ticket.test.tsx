import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { OrderTicket, validateTicket, type TicketInput } from "./order-ticket";

// OrderTicket (research fin-live, Kokoah, Ed Chen): every field is checked before SEND is enabled, the review repeats
// the order, and Send is a second press. Fixtures are exact: 100 shares at $100.25 is $10,025.00 notional.

const valid: TicketInput = {
  quantity: "100",
  price: "100.25",
  lotSize: 100,
  tickSizeMinor: 5,
  currency: "USD",
  sessionOpen: true,
};

describe("validateTicket (exact checks, every problem reported)", () => {
  it("a valid limit order has no problems and parses to exact minor units", () => {
    expect(validateTicket(valid)).toEqual({ quantity: 100n, priceMinor: 10025n, problems: [] });
  });

  it("a quantity that is not a multiple of the lot size is reported", () => {
    expect(validateTicket({ ...valid, quantity: "150" }).problems).toEqual([
      "Quantity must be a positive multiple of 100",
    ]);
  });

  it("a quantity with letters is reported as not a whole number", () => {
    expect(validateTicket({ ...valid, quantity: "1e2" }).problems).toEqual([
      "Quantity must be a whole number",
    ]);
  });

  it("a price off the tick grid is reported with the tick in currency", () => {
    expect(validateTicket({ ...valid, price: "100.27" })).toEqual({
      quantity: 100n,
      priceMinor: null,
      problems: ["Price must be a multiple of $0.05"],
    });
  });

  it("a price with more decimal places than the currency is reported as not a decimal amount", () => {
    expect(validateTicket({ ...valid, price: "100.125" }).problems).toEqual([
      "Price must be a decimal amount in USD",
    ]);
  });

  it("a closed session blocks the order", () => {
    expect(validateTicket({ ...valid, sessionOpen: false }).problems).toEqual([
      "The market is closed: the order cannot be sent",
    ]);
  });

  it("reports every problem, not only the first", () => {
    expect(
      validateTicket({ ...valid, quantity: "5", price: "1.001", sessionOpen: false }).problems,
    ).toHaveLength(3);
  });
});

describe("OrderTicket input dependence", () => {
  it("reviews the default order with its exact notional", () => {
    render(<OrderTicket />);
    fireEvent.click(screen.getByRole("button", { name: "Review order" }));
    expect(screen.getByRole("status").textContent).toBe(
      "Review: Buy 100 ACME at $100.25, notional $10,025.00.",
    );
  });

  it("disables Review and lists the problem when the quantity is not a whole lot", () => {
    render(<OrderTicket />);
    fireEvent.change(screen.getByLabelText("Quantity (multiple of 100)"), {
      target: { value: "150" },
    });
    expect(
      (screen.getByRole("button", { name: "Review order" }) as HTMLButtonElement).disabled,
    ).toBe(true);
    expect(screen.getByText("Quantity must be a positive multiple of 100")).toBeTruthy();
  });

  it("names the field in error with aria-invalid and points it at the problem list", () => {
    render(<OrderTicket />);
    const price = screen.getByLabelText("Limit price (USD)");
    fireEvent.change(price, { target: { value: "100.27" } });
    expect(price.getAttribute("aria-invalid")).toBe("true");
    expect(price.getAttribute("aria-describedby")).toBeTruthy();
  });

  it("reflects the side the reader chose in the review", () => {
    render(<OrderTicket />);
    fireEvent.click(screen.getByLabelText("Sell"));
    fireEvent.click(screen.getByRole("button", { name: "Review order" }));
    expect(screen.getByRole("status").textContent).toContain("Review: Sell 100 ACME");
  });

  it("sends only on the second press, with the exact quantity and price", () => {
    const onSubmit = vi.fn();
    render(<OrderTicket onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole("button", { name: "Review order" }));
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Send order" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ side: "buy", quantity: 100n, priceMinor: 10025n });
    expect(screen.getByText("Order sent.")).toBeTruthy();
  });

  it("clears the review when a field changes, so a stale order cannot be sent", () => {
    render(<OrderTicket />);
    fireEvent.click(screen.getByRole("button", { name: "Review order" }));
    fireEvent.change(screen.getByLabelText("Limit price (USD)"), { target: { value: "100.30" } });
    expect(screen.queryByRole("button", { name: "Send order" })).toBeNull();
  });
});

describe("OrderTicket frame (labeled fields, 44px targets, container query)", () => {
  it("names the side as a labeled group of radio buttons", () => {
    render(<OrderTicket />);
    expect(screen.getByRole("group", { name: "Side" })).toBeTruthy();
    expect((screen.getByLabelText("Buy") as HTMLInputElement).checked).toBe(true);
  });

  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<OrderTicket />);
    const root = container.querySelector("[data-order-ticket-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("order-ticket");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container order-ticket (min-width: 640px)",
    );
  });

  it("sets a 44 by 44 pixel minimum on the fields and buttons", () => {
    const { container } = render(<OrderTicket />);
    const css = container.querySelector("style")?.textContent ?? "";
    expect(css).toContain("min-height: 44px");
    expect(css).toContain("width: 44px");
  });
});
