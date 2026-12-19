import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BalanceSheetTrees, nodeTotal } from "./balance-sheet-trees";
import { DoubleEntryJournalTables, entryBalance } from "./double-entry-journal-tables";
import { DockedToolbars } from "./docked-toolbars";
import { DraggableSortableLists, moveItem } from "./draggable-sortable-lists";

describe("nodeTotal", () => {
  it("sums a node's own amount and everything beneath it", () => {
    expect(
      nodeTotal({
        name: "A",
        amountCents: 10,
        children: [
          { name: "B", amountCents: 5 },
          { name: "C", children: [{ name: "D", amountCents: 1 }] },
        ],
      }),
    ).toBe(16);
  });
});

describe("BalanceSheetTrees", () => {
  it("shows the group total from its accounts", () => {
    render(<BalanceSheetTrees />);
    expect(screen.getByText("Assets: 62000")).toBeInTheDocument();
  });
});

describe("entryBalance", () => {
  it("balances only when debit equals credit and reports the difference", () => {
    expect(entryBalance({ id: "x", debitCents: 500, creditCents: 500 })).toEqual({
      balanced: true,
      difference: 0,
    });
    expect(entryBalance({ id: "x", debitCents: 1200, creditCents: 1000 })).toEqual({
      balanced: false,
      difference: 200,
    });
  });
});

describe("DoubleEntryJournalTables", () => {
  it("flags an unbalanced entry", () => {
    render(<DoubleEntryJournalTables />);
    expect(screen.getByText("Off by 200")).toBeInTheDocument();
    expect(screen.getByText("Balanced")).toBeInTheDocument();
  });
});

describe("DockedToolbars", () => {
  it("moves focus along the toolbar with the arrow keys and wraps", () => {
    const onActivate = vi.fn();
    render(<DockedToolbars onActivate={onActivate} />);
    const bold = screen.getByRole("button", { name: "Bold" });
    fireEvent.keyDown(bold, { key: "ArrowLeft" });
    expect(screen.getByRole("button", { name: "Link" }).getAttribute("tabindex")).toBe("0");
    fireEvent.click(screen.getByRole("button", { name: "Italic" }));
    expect(onActivate).toHaveBeenCalledWith("Italic");
  });
});

describe("moveItem", () => {
  it("moves an item one place and leaves the ends unchanged", () => {
    expect(moveItem(["a", "b", "c"], 1, -1)).toEqual(["b", "a", "c"]);
    expect(moveItem(["a", "b", "c"], 0, -1)).toEqual(["a", "b", "c"]);
  });
});

describe("DraggableSortableLists", () => {
  it("reorders and reports the new order", () => {
    const onChange = vi.fn();
    render(<DraggableSortableLists onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Move Second up" }));
    expect(onChange).toHaveBeenLastCalledWith(["Second", "First", "Third"]);
  });
});
