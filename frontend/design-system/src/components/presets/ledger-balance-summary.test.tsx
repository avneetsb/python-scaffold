import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LedgerBalanceSummary, ledgerBalance } from "./ledger-balance-summary";

// LedgerBalanceSummary (research fin-ledger-ui, Punji, Lopifi): the closing balance is derived exactly from the opening
// balance and posted totals, then checked against the statement, and a difference is stated rather than forced away.
// Fixture: opening $1,000.00, debits $650.00, credits $125.50 give closing $1,524.50.

const base = { openingMinor: 100000, debitsMinor: 65000, creditsMinor: 12550 };

describe("ledgerBalance (exact closing and statement difference)", () => {
  it("closing is opening plus debits minus credits, exact in minor units", () => {
    const b = ledgerBalance(base, "USD");
    expect(b.closing).toEqual({ minor: 152450n, currency: "USD" });
  });

  it("a statement closing equal to the derived closing has no difference", () => {
    const b = ledgerBalance({ ...base, statementClosingMinor: 152450 }, "USD");
    expect(b.difference).toEqual({ minor: 0n, currency: "USD" });
  });

  it("the difference is closing minus the statement, and may be negative", () => {
    expect(ledgerBalance({ ...base, statementClosingMinor: 152000 }, "USD").difference).toEqual({
      minor: 450n,
      currency: "USD",
    });
    expect(ledgerBalance({ ...base, statementClosingMinor: 153000 }, "USD").difference).toEqual({
      minor: -550n,
      currency: "USD",
    });
  });

  it("with no statement figure there is nothing to check", () => {
    const b = ledgerBalance(base, "USD");
    expect(b.statementClosing).toBeNull();
    expect(b.difference).toBeNull();
  });
});

describe("LedgerBalanceSummary input dependence", () => {
  it("writes the opening, debits, credits and derived closing in currency", () => {
    render(<LedgerBalanceSummary />);
    expect(screen.getByText("$1,000.00")).toBeTruthy();
    expect(screen.getByText("$650.00")).toBeTruthy();
    expect(screen.getByText("$125.50")).toBeTruthy();
    expect(screen.getAllByText("$1,524.50")).toHaveLength(2);
  });

  it("says it matches the statement when the closings agree", () => {
    render(<LedgerBalanceSummary />);
    expect(screen.getByRole("status").textContent).toBe("Matches the statement closing balance.");
  });

  it("states by how much it is off when the statement differs, with no sign", () => {
    render(<LedgerBalanceSummary statementClosingMinor={153000} />);
    expect(screen.getByRole("status").textContent).toBe(
      "Off by $5.50 from the statement closing balance.",
    );
  });

  it("names the statement closing as a term in the list", () => {
    render(<LedgerBalanceSummary />);
    expect(screen.getByText("Statement closing")).toBeTruthy();
    expect(screen.getByText("Closing balance")).toBeTruthy();
  });
});

describe("LedgerBalanceSummary frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<LedgerBalanceSummary />);
    const root = container.querySelector("[data-ledger-balance-summary-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("ledger-balance-summary");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container ledger-balance-summary (min-width: 640px)",
    );
  });
});
