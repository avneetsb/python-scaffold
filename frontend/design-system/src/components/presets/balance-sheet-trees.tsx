import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "balance";
const CONTAINER_CSS = [
  "[data-balance-sheet-trees-root] li { padding-block: 4px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-balance-sheet-trees-root] li { padding-block: 8px; } [data-balance-sheet-trees-root] ul ul { margin-inline-start: 16px; }",
  ),
].join("\n");

export interface AccountNode {
  name: string;
  amountCents?: number;
  children?: readonly AccountNode[];
}

/** Total of a node in whole cents: its own amount plus the totals of its children. */
export function nodeTotal(node: AccountNode): number {
  const own = Number.isFinite(node.amountCents) ? Math.round(node.amountCents as number) : 0;
  return own + (node.children ?? []).reduce((s, c) => s + nodeTotal(c), 0);
}

export interface BalanceSheetTreesProps {
  root?: AccountNode | null;
  label?: string;
  loading?: boolean;
  error?: string;
}

/** BalanceSheetTrees: accounts nested under their groups, each group showing the total of everything beneath it; a missing statement says so (ADR-0014). */
export function BalanceSheetTrees({
  root = {
    name: "Assets",
    children: [
      { name: "Cash", amountCents: 50000 },
      { name: "Receivables", amountCents: 12000 },
    ],
  },
  label = "Balance sheet",
  loading = false,
  error,
}: BalanceSheetTreesProps) {
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading balance sheet…</p>;
  else if (!root) content = <p>No accounts to show.</p>;
  else
    content = (
      <section aria-label={label}>
        <ul>
          <AccountRow node={root} />
        </ul>
      </section>
    );

  return (
    <div
      data-balance-sheet-trees-root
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

function AccountRow({ node }: { node: AccountNode }) {
  return (
    <li>
      <span>
        {node.name}: {nodeTotal(node)}
      </span>
      {node.children && node.children.length > 0 ? (
        <ul>
          {node.children.map((c) => (
            <AccountRow key={c.name} node={c} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
