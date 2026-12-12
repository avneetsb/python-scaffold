import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { TrialBalanceTables } from "./trial-balance-tables";

/** State matrix: an empty ledger says it has no accounts, rather than reporting a balanced zero total. */
describe("trial balance states", () => {
  it("says so for an empty ledger instead of showing a balanced zero table", () => {
    render(<TrialBalanceTables rows={[]} label="Trial balance" />);
    expect(screen.getByText("No accounts in this ledger.")).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("flags an unbalanced ledger", () => {
    const { container } = render(
      <TrialBalanceTables
        rows={[{ account: "Cash", debitCents: 100, creditCents: 0 }]}
        label="Trial balance"
      />,
    );
    expect(container.querySelector("table")?.getAttribute("data-balanced")).toBe("false");
    expect(screen.getByRole("alert").textContent).toContain("100");
  });
});
