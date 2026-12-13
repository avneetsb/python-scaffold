import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ChartOfAccountsTree, rolledUpBalance, type ChartAccount } from "./chart-of-accounts-tree";

// ChartOfAccountsTree (research fin-ledger-ui, Nasaqui, Stabiso): each parent shows its balance rolled up from its
// sub-accounts, exactly in minor units. Fixture: Trade receivables is a control account with Customer A $750.00 and
// Customer B $500.00, so it rolls up to $1,250.00; Assets rolls up 1010 Cash $5,000.00 plus receivables to $6,250.00.

const receivables: ChartAccount = {
  code: "1100",
  name: "Trade receivables",
  kind: "asset",
  balanceMinor: 0,
  control: true,
  children: [
    { code: "1110", name: "Customer A", kind: "asset", balanceMinor: 75000 },
    { code: "1120", name: "Customer B", kind: "asset", balanceMinor: 50000 },
  ],
};

describe("rolledUpBalance (exact sums over sub-accounts)", () => {
  it("a control account rolls its sub-accounts up exactly", () => {
    expect(rolledUpBalance(receivables, "USD")).toEqual({ minor: 125000n, currency: "USD" });
  });

  it("a parent adds its own balance to every child's rolled-up balance", () => {
    const assets: ChartAccount = {
      code: "1000",
      name: "Assets",
      kind: "asset",
      balanceMinor: 1,
      children: [
        { code: "1010", name: "Cash at bank", kind: "asset", balanceMinor: 500000 },
        receivables,
      ],
    };
    expect(rolledUpBalance(assets, "USD")).toEqual({ minor: 625001n, currency: "USD" });
  });

  it("a leaf account is its own balance", () => {
    expect(
      rolledUpBalance({ code: "1010", name: "Cash", kind: "asset", balanceMinor: 500000 }, "USD"),
    ).toEqual({ minor: 500000n, currency: "USD" });
  });
});

describe("ChartOfAccountsTree input dependence", () => {
  it("writes the rolled-up balance of the default tree in currency", () => {
    render(<ChartOfAccountsTree />);
    expect(screen.getByText("$6,250.00")).toBeTruthy();
    expect(screen.getByText("$1,250.00")).toBeTruthy();
    expect(screen.getByText("$5,000.00")).toBeTruthy();
  });

  it("marks each control account as subledger only, with the reason it is refused", () => {
    render(<ChartOfAccountsTree />);
    expect(screen.getAllByText("Subledger only: not open for manual entry")).toHaveLength(2);
  });

  it("names each account by code and name", () => {
    render(<ChartOfAccountsTree />);
    expect(screen.getByText("Trade receivables")).toBeTruthy();
    expect(screen.getByText("2012")).toBeTruthy();
    expect(screen.getByText("$100.00")).toBeTruthy();
  });

  it("renders a supplied tree with its own balance and currency", () => {
    render(
      <ChartOfAccountsTree
        currency="EUR"
        accounts={[{ code: "9000", name: "Suspense", kind: "expense", balanceMinor: 1 }]}
      />,
    );
    expect(screen.getByText("€0.01")).toBeTruthy();
    expect(screen.queryByText("$6,250.00")).toBeNull();
  });

  it("opens every parent account by default and leaves a leaf as a row", () => {
    const { container } = render(<ChartOfAccountsTree />);
    const parents = container.querySelectorAll("details");
    expect(parents.length).toBe(4);
    parents.forEach((parent) => expect(parent.hasAttribute("open")).toBe(true));
    expect(container.querySelectorAll(".chart-of-accounts-tree__row").length).toBe(5);
  });
});

describe("ChartOfAccountsTree frame (container query)", () => {
  it("is an inline-size container and emits its md container rule", () => {
    const { container } = render(<ChartOfAccountsTree />);
    const root = container.querySelector("[data-chart-of-accounts-tree-root]") as HTMLElement;
    expect(root.style.containerType).toBe("inline-size");
    expect(root.style.containerName).toBe("chart-of-accounts-tree");
    expect(container.querySelector("style")?.textContent).toContain(
      "@container chart-of-accounts-tree (min-width: 640px)",
    );
  });
});
