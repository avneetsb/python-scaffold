import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { InvoicePreviews, formatCents, invoiceTotals } from "./invoice-previews";
import { KPICards, kpiChange } from "./kpi-cards";
import { KeyValueLists, displayValue } from "./key-value-lists";
import { TransactionFeeds, runningBalance } from "./transaction-feeds";

describe("invoiceTotals", () => {
  it("computes subtotal, rounded tax and total in cents", () => {
    expect(
      invoiceTotals(
        [
          { description: "a", quantity: 2, unitCents: 50000 },
          { description: "b", quantity: 1, unitCents: 1999 },
        ],
        0.08,
      ),
    ).toEqual({
      subtotal: 101999,
      tax: 8160,
      total: 110159,
    });
  });

  it("ignores negative quantities and prices", () => {
    expect(invoiceTotals([{ description: "x", quantity: -3, unitCents: 500 }], 0)).toEqual({
      subtotal: 0,
      tax: 0,
      total: 0,
    });
  });
});

describe("formatCents", () => {
  it("formats whole dollars with two decimals", () => {
    expect(formatCents(101999)).toBe("$1,019.99");
    expect(formatCents(5)).toBe("$0.05");
    expect(formatCents(-250)).toBe("-$2.50");
  });
});

describe("InvoicePreviews", () => {
  it("shows the computed total", () => {
    render(<InvoicePreviews taxRate={0} />);
    expect(screen.getByText("Total $1,019.99")).toBeInTheDocument();
  });
});

describe("kpiChange", () => {
  it("gives the signed percentage and direction", () => {
    expect(kpiChange(1200, 1000)).toEqual({ percent: 20, direction: "up" });
    expect(kpiChange(800, 1000)).toEqual({ percent: -20, direction: "down" });
    expect(kpiChange(5, 0)).toEqual({ percent: null, direction: "flat" });
  });
});

describe("KPICards", () => {
  it("states the direction in words", () => {
    const { container } = render(<KPICards value={800} previous={1000} />);
    expect(container.querySelector("section")?.getAttribute("data-direction")).toBe("down");
    expect(screen.getByText("Down 20%")).toBeInTheDocument();
  });
});

describe("runningBalance", () => {
  it("accumulates in order from the opening balance", () => {
    expect(
      runningBalance(100, [
        { id: "a", amountCents: -30 },
        { id: "b", amountCents: 50 },
      ]),
    ).toEqual([
      { id: "a", balance: 70 },
      { id: "b", balance: 120 },
    ]);
  });
});

describe("TransactionFeeds", () => {
  it("shows the balance after each movement", () => {
    const { container } = render(<TransactionFeeds />);
    expect(container.querySelectorAll("li")[1]?.getAttribute("data-balance")).toBe("11500");
  });
});

describe("displayValue and KeyValueLists", () => {
  it("marks missing values instead of leaving them blank", () => {
    expect(displayValue(null)).toBe("—");
    expect(displayValue("   ")).toBe("—");
    expect(displayValue("Team")).toBe("Team");
    render(<KeyValueLists />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });
});
