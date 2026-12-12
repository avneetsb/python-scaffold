import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { IncomeStatementTrees, netIncome } from "./income-statement-trees";

const REVENUE = { name: "Revenue", children: [{ name: "Sales", amountCents: 90000 }] };
const EXPENSES = {
  name: "Expenses",
  children: [
    { name: "Rent", amountCents: 30000 },
    { name: "Staff", amountCents: 25000 },
  ],
};

describe("IncomeStatementTrees (research income-statement-trees.md)", () => {
  it("computes net income from the account tree, not from a typed total", () => {
    expect(netIncome(REVENUE, EXPENSES)).toBe(35000);
    expect(netIncome({ name: "R", amountCents: 10 }, { name: "E", amountCents: 25 })).toBe(-15);
  });

  it("names the statement by its label and shows revenue, expenses and net income", () => {
    render(<IncomeStatementTrees />);
    expect(screen.getByRole("region", { name: "Income statement" })).toBeTruthy();
    expect(screen.getByText("Revenue 90000")).toBeInTheDocument();
    expect(screen.getByText("Expenses 55000")).toBeInTheDocument();
    expect(screen.getByText("Net income 35000")).toBeInTheDocument();
  });

  it("says so when no account has an amount line and announces loading and errors", () => {
    const empty = { name: "Revenue" };
    const { rerender } = render(<IncomeStatementTrees revenue={empty} expenses={{ name: "E" }} />);
    expect(screen.getByText("No accounts in this period.")).toBeTruthy();
    rerender(<IncomeStatementTrees loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading income statement…");
    rerender(<IncomeStatementTrees error="Statement unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Statement unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<IncomeStatementTrees />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container income (min-width: 640px)");
    const root = container.querySelector("[data-income-statement-trees-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
