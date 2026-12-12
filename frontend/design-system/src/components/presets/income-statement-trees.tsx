import { nodeTotal, type AccountNode } from "./balance-sheet-trees";

/** Net income in whole cents: revenue total minus expense total, computed from the account tree. */
export function netIncome(revenue: AccountNode, expenses: AccountNode): number {
  return nodeTotal(revenue) - nodeTotal(expenses);
}

export interface IncomeStatementTreesProps {
  revenue?: AccountNode;
  expenses?: AccountNode;
  label?: string;
}

/** IncomeStatementTrees: revenue and expenses nested by group, with net income computed rather than typed in (ADR-0014). */
export function IncomeStatementTrees({
  revenue = { name: "Revenue", children: [{ name: "Sales", amountCents: 90000 }] },
  expenses = {
    name: "Expenses",
    children: [
      { name: "Rent", amountCents: 30000 },
      { name: "Staff", amountCents: 25000 },
    ],
  },
  label = "Income statement",
}: IncomeStatementTreesProps) {
  return (
    <section aria-label={label}>
      <p>Revenue {nodeTotal(revenue)}</p>
      <p>Expenses {nodeTotal(expenses)}</p>
      <p>Net income {netIncome(revenue, expenses)}</p>
    </section>
  );
}
