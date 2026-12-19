import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DoubleEntryJournalTables, entryBalance } from "./double-entry-journal-tables";

describe("DoubleEntryJournalTables (research double-entry-journal-tables.md)", () => {
  it("balances only when debit and credit are equal and reports the difference", () => {
    expect(entryBalance({ id: "x", debitCents: 500, creditCents: 500 })).toEqual({
      balanced: true,
      difference: 0,
    });
    expect(entryBalance({ id: "x", debitCents: 1200, creditCents: 1000 })).toEqual({
      balanced: false,
      difference: 200,
    });
  });

  it("flags an unbalanced entry and marks the row", () => {
    render(<DoubleEntryJournalTables />);
    expect(screen.getByText("Off by 200")).toBeInTheDocument();
    expect(screen.getByText("Balanced")).toBeInTheDocument();
    const row = screen.getByRole("cell", { name: "J-2" }).closest("tr");
    expect(row?.getAttribute("data-balanced")).toBe("false");
  });

  it("names the journal by its label", () => {
    render(<DoubleEntryJournalTables label="March journal" />);
    expect(screen.getByRole("table", { name: "March journal" })).toBeTruthy();
  });

  it("says so when there are no entries and announces loading and errors", () => {
    const { rerender } = render(<DoubleEntryJournalTables entries={[]} />);
    expect(screen.getByText("No journal entries for this period.")).toBeTruthy();
    rerender(<DoubleEntryJournalTables loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading journal entries…");
    rerender(<DoubleEntryJournalTables error="Journal unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Journal unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<DoubleEntryJournalTables />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container journal (min-width: 640px)");
    const root = container.querySelector("[data-double-entry-journal-tables-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
