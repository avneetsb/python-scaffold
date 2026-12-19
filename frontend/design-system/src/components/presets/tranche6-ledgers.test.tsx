import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { HorizontalLists } from "./horizontal-lists";
import { PivotTables, pivotSums } from "./pivot-tables";
import { TreeGrids, toggleExpanded } from "./tree-grids";
import { TrialBalanceTables, trialBalance } from "./trial-balance-tables";

describe("trialBalance", () => {
  it("is balanced only when debits equal credits", () => {
    expect(
      trialBalance([
        { account: "a", debitCents: 500, creditCents: 0 },
        { account: "b", debitCents: 0, creditCents: 500 },
      ]),
    ).toEqual({ debits: 500, credits: 500, balanced: true });
    expect(trialBalance([{ account: "a", debitCents: 500, creditCents: 0 }]).balanced).toBe(false);
  });
});

describe("TrialBalanceTables", () => {
  it("flags an unbalanced ledger with the difference", () => {
    render(<TrialBalanceTables rows={[{ account: "Cash", debitCents: 700, creditCents: 0 }]} />);
    expect(screen.getByRole("alert").textContent).toContain("700");
  });

  it("shows no alert when balanced", () => {
    render(<TrialBalanceTables />);
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("pivotSums", () => {
  it("sums per group in first-seen order and treats non-finite amounts as zero", () => {
    expect(
      pivotSums([
        { group: "T", amount: 120 },
        { group: "F", amount: 45 },
        { group: "T", amount: 80 },
        { group: "F", amount: Number.NaN },
      ]),
    ).toEqual([
      { group: "T", total: 200 },
      { group: "F", total: 45 },
    ]);
  });
});

describe("PivotTables", () => {
  it("shows the group totals", () => {
    render(<PivotTables />);
    expect(screen.getByText("200")).toBeInTheDocument();
  });
});

describe("toggleExpanded and TreeGrids", () => {
  it("adds and removes one id", () => {
    expect(toggleExpanded([], "docs")).toEqual(["docs"]);
    expect(toggleExpanded(["docs", "src"], "docs")).toEqual(["src"]);
  });

  it("shows children only after the branch is expanded", () => {
    render(<TreeGrids />);
    expect(screen.queryByText("Guide")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Docs" }));
    expect(screen.getByText("Guide")).toBeInTheDocument();
    expect(
      screen
        .getByRole("button", { name: "Docs" })
        .closest('[role="treeitem"]')
        ?.getAttribute("aria-expanded"),
    ).toBe("true");
  });
});

describe("HorizontalLists", () => {
  it("shows the count and an explicit empty state", () => {
    const { container, rerender } = render(<HorizontalLists />);
    expect(container.querySelector("[data-count]")?.getAttribute("data-count")).toBe("3");
    rerender(<HorizontalLists items={[]} />);
    expect(screen.getByText("Nothing here yet")).toBeInTheDocument();
  });
});
