import { useState } from "react";

import { toggleExpanded } from "./tree-grids";

export interface NestedRow {
  id: string;
  label: string;
  amount: number;
  children?: readonly NestedRow[];
}

/** The row's amount plus every descendant's, so a parent row shows the total beneath it. */
export function rowTotal(row: NestedRow): number {
  return (
    (Number.isFinite(row.amount) ? row.amount : 0) +
    (row.children ?? []).reduce((s, c) => s + rowTotal(c), 0)
  );
}

export interface ExpandableNestedTablesProps {
  rows?: readonly NestedRow[];
  label?: string;
}

/** ExpandableNestedTables: rows that open to reveal sub-rows; each parent shows the total of its children (ADR-0014). */
export function ExpandableNestedTables({
  rows = [
    {
      id: "q1",
      label: "Q1",
      amount: 0,
      children: [
        { id: "jan", label: "January", amount: 40 },
        { id: "feb", label: "February", amount: 60 },
      ],
    },
    { id: "q2", label: "Q2", amount: 25 },
  ],
  label = "Quarters",
}: ExpandableNestedTablesProps) {
  const [expanded, setExpanded] = useState<string[]>([]);

  function renderRows(list: readonly NestedRow[], depth: number): React.ReactNode[] {
    const out: React.ReactNode[] = [];
    for (const row of list) {
      const hasChildren = (row.children?.length ?? 0) > 0;
      const open = expanded.includes(row.id);
      out.push(
        <tr key={row.id}>
          <td style={{ paddingLeft: depth * 12 }}>
            {hasChildren ? (
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setExpanded((e) => toggleExpanded(e, row.id))}
              >
                {row.label}
              </button>
            ) : (
              row.label
            )}
          </td>
          <td>{rowTotal(row)}</td>
        </tr>,
      );
      if (hasChildren && open) out.push(...renderRows(row.children ?? [], depth + 1));
    }
    return out;
  }

  if (rows.length === 0) return <p aria-label={label}>No rows to show.</p>;
  return (
    <table aria-label={label}>
      <tbody>{renderRows(rows, 0)}</tbody>
    </table>
  );
}
