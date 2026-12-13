import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  checkJournal,
  DoubleEntryJournalForm,
  type JournalLineInput,
} from "./double-entry-journal-form";

// DoubleEntryJournalForm (research fin-ledger-ui, Blessing, BusinessMade, Cynco): the footer shows exact debit and
// credit totals, reads Balanced or Off by X, and Post stays disabled until the entry balances. Fixture: a $1,250.00
// debit to Cash at bank against a $1,250.00 credit to Trade receivables balances exactly.

const balanced: readonly JournalLineInput[] = [
  { account: "Cash at bank", debit: "1250.00", credit: "" },
  { account: "Trade receivables", debit: "", credit: "1250.00" },
];

describe("checkJournal (exact totals and posting problems)", () => {
  it("a balanced two-line entry has equal exact totals and no problems", () => {
    const c = checkJournal(balanced, "USD");
    expect(c.debits).toEqual({ minor: 125000n, currency: "USD" });
    expect(c.credits).toEqual({ minor: 125000n, currency: "USD" });
    expect(c.difference).toEqual({ minor: 0n, currency: "USD" });
    expect(c.problems).toEqual([]);
    expect(c.postings).toHaveLength(2);
  });

  it("the difference is debits minus credits, exact to the cent", () => {
    const c = checkJournal(
      [
        { account: "Cash", debit: "100.00", credit: "" },
        { account: "Revenue", debit: "", credit: "125.00" },
      ],
      "USD",
    );
    expect(c.difference).toEqual({ minor: -2500n, currency: "USD" });
  });

  it("a blank line is ignored and does not count toward the two-line minimum", () => {
    const c = checkJournal([...balanced, { account: "", debit: "", credit: "" }], "USD");
    expect(c.problems).toEqual([]);
    expect(c.postings).toHaveLength(2);
  });

  it("a line with both a debit and a credit is reported", () => {
    const c = checkJournal(
      [
        { account: "Cash", debit: "10.00", credit: "10.00" },
        { account: "Revenue", debit: "", credit: "10.00" },
      ],
      "USD",
    );
    expect(c.problems).toEqual(["Line 1: enter a debit or a credit, not both"]);
  });

  it("an amount with more decimal places than the currency is reported", () => {
    const c = checkJournal(
      [
        { account: "Cash", debit: "1.001", credit: "" },
        { account: "Revenue", debit: "", credit: "1.00" },
      ],
      "USD",
    );
    // The unparsed line is not counted, so only one line with an amount remains.
    expect(c.problems).toEqual([
      "Line 1: amount must be a decimal amount in USD",
      "An entry needs at least two lines with amounts",
    ]);
  });

  it("a negative amount is reported", () => {
    const c = checkJournal(
      [
        { account: "Cash", debit: "-5.00", credit: "" },
        { account: "Revenue", debit: "", credit: "5.00" },
      ],
      "USD",
    );
    expect(c.problems).toEqual(["Line 1: amounts cannot be negative"]);
  });

  it("an amount with no account is reported", () => {
    const c = checkJournal(
      [
        { account: "", debit: "5.00", credit: "" },
        { account: "Revenue", debit: "", credit: "5.00" },
      ],
      "USD",
    );
    expect(c.problems).toEqual(["Line 1: choose an account"]);
  });

  it("an entry with fewer than two lines with amounts is reported", () => {
    expect(checkJournal([{ account: "Cash", debit: "5.00", credit: "" }], "USD").problems).toEqual([
      "An entry needs at least two lines with amounts",
    ]);
  });
});

describe("DoubleEntryJournalForm input dependence", () => {
  it("reads Balanced with the exact totals for the default entry", () => {
    render(<DoubleEntryJournalForm />);
    expect(screen.getByText("Balanced")).toBeTruthy();
    expect(screen.getByText("Debits $1,250.00")).toBeTruthy();
    expect(screen.getByText("Credits $1,250.00")).toBeTruthy();
  });

  it("reads Off by the exact difference and disables Post when the entry does not balance", () => {
    render(<DoubleEntryJournalForm />);
    fireEvent.change(screen.getByLabelText("Line 2 credit"), { target: { value: "1200.00" } });
    expect(screen.getByText("Off by $50.00")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Post entry" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("posts the postings of a balanced entry and says so", () => {
    const onPost = vi.fn();
    render(<DoubleEntryJournalForm onPost={onPost} />);
    fireEvent.click(screen.getByRole("button", { name: "Post entry" }));
    expect(onPost).toHaveBeenCalledWith([
      {
        account: "Cash at bank",
        debit: { minor: 125000n, currency: "USD" },
        credit: { minor: 0n, currency: "USD" },
      },
      {
        account: "Trade receivables",
        debit: { minor: 0n, currency: "USD" },
        credit: { minor: 125000n, currency: "USD" },
      },
    ]);
    expect(screen.getByRole("status").textContent).toBe("Entry posted.");
  });

  it("lists the problem in words and keeps Post disabled", () => {
    render(<DoubleEntryJournalForm />);
    fireEvent.change(screen.getByLabelText("Line 1 debit"), { target: { value: "1.001" } });
    expect(screen.getByText("Line 1: amount must be a decimal amount in USD")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Post entry" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });

  it("Add line appends a blank line that the entry can use", () => {
    render(<DoubleEntryJournalForm />);
    fireEvent.click(screen.getByRole("button", { name: "Add line" }));
    expect(screen.getByLabelText("Line 3 account")).toBeTruthy();
  });
});

describe("DoubleEntryJournalForm frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<DoubleEntryJournalForm />);
    const root = container.querySelector("[data-double-entry-journal-form-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("double-entry-journal-form");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container double-entry-journal-form (min-width: 640px)",
    );
  });
});
