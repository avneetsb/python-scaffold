import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { BalanceSheetTrees, nodeTotal } from "./balance-sheet-trees";

describe("BalanceSheetTrees (research balance-sheet-trees.md)", () => {
  it("totals a node in whole cents from its own amount and everything beneath it", () => {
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

  it("shows each group total from its accounts", () => {
    render(<BalanceSheetTrees />);
    expect(screen.getByText("Assets: 62000")).toBeInTheDocument();
    expect(screen.getByText("Cash: 50000")).toBeInTheDocument();
  });

  it("names the statement by its label and nests accounts under their group", () => {
    render(<BalanceSheetTrees label="Balance sheet" />);
    const region = screen.getByRole("region", { name: "Balance sheet" });
    const group = within(region).getByText("Assets: 62000").closest("li");
    expect(group?.querySelectorAll("ul > li")).toHaveLength(2);
  });

  it("says so when there is no statement and announces loading and errors", () => {
    const { rerender } = render(<BalanceSheetTrees root={null} />);
    expect(screen.getByText("No accounts to show.")).toBeTruthy();
    rerender(<BalanceSheetTrees loading />);
    expect(screen.getByRole("status").textContent).toBe("Loading balance sheet…");
    rerender(<BalanceSheetTrees error="Statement unavailable" />);
    expect(screen.getByRole("alert").textContent).toBe("Statement unavailable");
  });

  it("adapts to its container: the md container rule is emitted and the root is an inline-size container", () => {
    const { container } = render(<BalanceSheetTrees />);
    const style = container.querySelector("style")?.textContent ?? "";
    expect(style).toContain("@container balance (min-width: 640px)");
    const root = container.querySelector("[data-balance-sheet-trees-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
  });
});
