import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { TrialBalanceTables, trialBalance } from "./trial-balance-tables";

describe("TrialBalanceTables (research trial-balance-tables.md)", () => {
  it("is balanced only when debits equal credits", () => {
    expect(
      trialBalance([
        { account: "a", debitCents: 500, creditCents: 0 },
        { account: "b", debitCents: 0, creditCents: 500 },
      ]),
    ).toEqual({ debits: 500, credits: 500, balanced: true });
    expect(trialBalance([{ account: "a", debitCents: 500, creditCents: 0 }]).balanced).toBe(false);
  });

  it("names the table, lists each account row and the totals", () => {
    render(<TrialBalanceTables />);
    const table = screen.getByRole("table", { name: "Trial balance" });
    expect(within(table).getByRole("rowheader", { name: "Cash" }).parentElement?.textContent).toBe(
      "Cash500000",
    );
    expect(
      within(table).getByRole("rowheader", { name: "Totals" }).parentElement?.textContent,
    ).toBe("Totals5000050000");
  });

  it("flags an unbalanced ledger with the difference in an alert", () => {
    render(<TrialBalanceTables rows={[{ account: "Cash", debitCents: 700, creditCents: 0 }]} />);
    expect(screen.getByRole("alert").textContent).toContain("700");
  });

  it("shows no alert when balanced", () => {
    render(<TrialBalanceTables />);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("says so when there are no accounts and announces loading and errors", () => {
    const { rerender } = render(<TrialBalanceTables rows={[]} />);
    expect(screen.getByText("No accounts in this ledger.")).toBeTruthy();
    rerender(<TrialBalanceTables loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading trial balance…");
    rerender(<TrialBalanceTables error="Ledger unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Ledger unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<TrialBalanceTables />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container trial (min-width: 640px)");
    const root = container.querySelector("[data-trial-balance-tables-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
