import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AccountSummaryBar, accountSummary } from "./account-summary-bar";

// AccountSummaryBar (research fin-ledger, fin-numerics): equity is cash plus positions value, computed exactly in minor
// units. Fixture: cash $5,000.00 and positions $10,250.00 give equity $15,250.00; margin $3,812.50 is 25% of equity.

const input = {
  cashMinor: 500000,
  positionsValueMinor: 1025000,
  dayPnlMinor: 25000,
  marginUsedMinor: 381250,
};

describe("accountSummary (exact figures)", () => {
  it("equity is cash plus positions value, and margin is basis points of equity", () => {
    const s = accountSummary(input, "USD");
    expect(s.equity).toEqual({ minor: 1525000n, currency: "USD" });
    expect(s.marginBps).toBe(2500n);
  });

  it("margin has no share when equity is not positive", () => {
    expect(
      accountSummary({ ...input, cashMinor: 0, positionsValueMinor: 0 }, "USD").marginBps,
    ).toBeNull();
  });

  it("margin share rounds half away from zero: 1 of 3 is 33.33%, i.e. 3333 basis points", () => {
    const s = accountSummary(
      { ...input, cashMinor: 2, positionsValueMinor: 1, marginUsedMinor: 1 },
      "USD",
    );
    expect(s.marginBps).toBe(3333n);
  });
});

describe("AccountSummaryBar input dependence", () => {
  it("writes each figure with its name in the currency", () => {
    render(<AccountSummaryBar {...input} />);
    expect(screen.getByText("$5,000.00")).toBeTruthy();
    expect(screen.getByText("$10,250.00")).toBeTruthy();
    expect(screen.getByText("$15,250.00")).toBeTruthy();
  });

  it("writes the day P&L with its sign and the margin share of equity", () => {
    render(<AccountSummaryBar {...input} />);
    expect(screen.getByText("+$250.00")).toBeTruthy();
    expect(screen.getByText("25% of equity")).toBeTruthy();
  });

  it("shows a negative day P&L with a minus sign", () => {
    render(<AccountSummaryBar {...input} dayPnlMinor={-25000} />);
    expect(screen.getByText("-$250.00")).toBeTruthy();
  });

  it("says n/a for margin when equity is zero", () => {
    render(
      <AccountSummaryBar
        cashMinor={0}
        positionsValueMinor={0}
        dayPnlMinor={0}
        marginUsedMinor={0}
      />,
    );
    expect(screen.getByText("n/a")).toBeTruthy();
  });

  it("names each figure as a term in the list", () => {
    render(<AccountSummaryBar {...input} />);
    expect(screen.getByText("Day P&L")).toBeTruthy();
    expect(screen.getByText("Margin used")).toBeTruthy();
  });
});

describe("AccountSummaryBar frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<AccountSummaryBar />);
    const root = container.querySelector("[data-account-summary-bar-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("account-summary-bar");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container account-summary-bar (min-width: 640px)",
    );
  });
});
