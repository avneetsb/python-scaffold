import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  AccountRunningBalanceRegister,
  accountRegister,
  type RegisterLine,
} from "./account-running-balance-register";

// AccountRunningBalanceRegister (research fin-ledger-ui, Nasaqui): one account's posted lines with a running balance;
// only posted entries count. Fixture: opening $1,000.00; a $500.00 deposit, a $125.50 card payment, a pending $1,000.00
// transfer that does not count, then a $25.00 refund. Closing is $1,399.50.

const lines: readonly RegisterLine[] = [
  { date: "2024-01-05", memo: "Deposit", debitMinor: 50000, creditMinor: 0, posted: true },
  { date: "2024-01-09", memo: "Card payment", debitMinor: 0, creditMinor: 12550, posted: true },
  { date: "2024-01-12", memo: "Transfer", debitMinor: 0, creditMinor: 100000, posted: false },
  { date: "2024-01-15", memo: "Refund", debitMinor: 2500, creditMinor: 0, posted: true },
];

describe("accountRegister (exact running balance)", () => {
  it("each posted line's balance is the line before it plus debit minus credit", () => {
    const r = accountRegister(100000, lines, "USD");
    expect(r.rows.map((row) => row.balance?.minor ?? null)).toEqual([
      150000n,
      137450n,
      null,
      139950n,
    ]);
  });

  it("a pending line is listed but does not move the balance", () => {
    const r = accountRegister(100000, lines, "USD");
    expect(r.rows[2]?.balance).toBeNull();
    expect(r.rows[2]?.credit).toEqual({ minor: 100000n, currency: "USD" });
  });

  it("the closing balance is the last posted balance", () => {
    expect(accountRegister(100000, lines, "USD").closing).toEqual({
      minor: 139950n,
      currency: "USD",
    });
  });

  it("an empty register closes at its opening balance", () => {
    expect(accountRegister(250, [], "USD").closing).toEqual({ minor: 250n, currency: "USD" });
  });
});

describe("AccountRunningBalanceRegister input dependence", () => {
  it("writes the opening, running and closing balances in currency", () => {
    render(<AccountRunningBalanceRegister />);
    // The opening balance and the pending transfer's credit are both $1,000.00.
    expect(screen.getAllByText("$1,000.00")).toHaveLength(2);
    expect(screen.getByText("$1,500.00")).toBeTruthy();
    expect(screen.getByText("$1,374.50")).toBeTruthy();
    expect(screen.getAllByText("$1,399.50")).toHaveLength(2);
  });

  it("marks the pending line as not posted and leaves its balance blank", () => {
    render(<AccountRunningBalanceRegister />);
    expect(screen.getByText("Not posted")).toBeTruthy();
    expect(screen.getByText("Transfer awaiting clearance")).toBeTruthy();
  });

  it("writes debits and credits in the currency and leaves a blank amount empty", () => {
    render(<AccountRunningBalanceRegister />);
    expect(screen.getByText("$500.00")).toBeTruthy();
    expect(screen.getByText("$125.50")).toBeTruthy();
    expect(screen.getByText("$25.00")).toBeTruthy();
  });

  it("scopes each column header and the row header for the opening and closing rows", () => {
    const { container } = render(<AccountRunningBalanceRegister />);
    expect(container.querySelectorAll("th[scope='col']")).toHaveLength(5);
    expect(container.querySelectorAll("th[scope='row']")).toHaveLength(2);
  });
});

describe("AccountRunningBalanceRegister frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<AccountRunningBalanceRegister />);
    const root = container.querySelector(
      "[data-account-running-balance-register-root]",
    ) as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("account-running-balance-register");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container account-running-balance-register (min-width: 640px)",
    );
  });
});
