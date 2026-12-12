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
  root?: AccountNode;
  label?: string;
}

/** BalanceSheetTrees: accounts nested under their groups, each group showing the total of everything beneath it (ADR-0014). */
export function BalanceSheetTrees({
  root = {
    name: "Assets",
    children: [
      { name: "Cash", amountCents: 50000 },
      { name: "Receivables", amountCents: 12000 },
    ],
  },
  label = "Balance sheet",
}: BalanceSheetTreesProps) {
  return (
    <ul role="tree" aria-label={label}>
      <TreeRow node={root} />
    </ul>
  );
}

function TreeRow({ node }: { node: AccountNode }) {
  return (
    <li role="treeitem">
      <span>
        {node.name}: {nodeTotal(node)}
      </span>
      {node.children && node.children.length > 0 ? (
        <ul role="group">
          {node.children.map((c) => (
            <TreeRow key={c.name} node={c} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
