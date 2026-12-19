import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "income";
const CONTAINER_CSS = [
  "[data-income-statement-trees-root] p { margin: 0; padding-block: 4px; font-variant-numeric: tabular-nums; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-income-statement-trees-root] p { padding-block: 8px; }",
  ),
].join("\n");

export interface IncomeAccountNode {
  name: string;
  amountCents?: number;
  children?: readonly IncomeAccountNode[];
}

/** Total of a node in whole cents: its own amount plus the totals of its children. */
function nodeTotal(node: IncomeAccountNode): number {
  const own = Number.isFinite(node.amountCents) ? Math.round(node.amountCents as number) : 0;
  return own + (node.children ?? []).reduce((s, c) => s + nodeTotal(c), 0);
}

/** Net income in whole cents: revenue total minus expense total, computed from the account tree. */
export function netIncome(revenue: IncomeAccountNode, expenses: IncomeAccountNode): number {
  return nodeTotal(revenue) - nodeTotal(expenses);
}

export interface IncomeStatementTreesProps {
  revenue?: IncomeAccountNode;
  expenses?: IncomeAccountNode;
  label?: string;
  loading?: boolean;
  error?: string;
}

/** IncomeStatementTrees: revenue and expenses nested by group, with net income computed rather than typed in; no accounts says so (ADR-0014). */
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
  loading = false,
  error,
}: IncomeStatementTreesProps) {
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading income statement…</p>;
  else if ((revenue.children?.length ?? 0) === 0 && (expenses.children?.length ?? 0) === 0)
    content = <p>No accounts in this period.</p>;
  else
    content = (
      <section aria-label={label}>
        <p>Revenue {nodeTotal(revenue)}</p>
        <p>Expenses {nodeTotal(expenses)}</p>
        <p>Net income {netIncome(revenue, expenses)}</p>
      </section>
    );

  return (
    <div
      data-income-statement-trees-root
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        color: "var(--ds-text)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      {content}
    </div>
  );
}
