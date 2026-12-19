import { useState, type ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "nested";
const CONTAINER_CSS = [
  "[data-expandable-nested-tables-root] th, [data-expandable-nested-tables-root] td { padding: 8px; text-align: start; }",
  "[data-expandable-nested-tables-root] button { min-height: 44px; min-width: 44px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-expandable-nested-tables-root] th, [data-expandable-nested-tables-root] td { padding: 12px; }",
  ),
].join("\n");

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
  loading?: boolean;
  error?: string;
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
  loading = false,
  error,
}: ExpandableNestedTablesProps) {
  const [expanded, setExpanded] = useState<string[]>([]);

  function toggleRow(id: string) {
    setExpanded((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));
  }

  function renderRows(list: readonly NestedRow[], depth: number): ReactNode[] {
    const out: ReactNode[] = [];
    for (const row of list) {
      const hasChildren = (row.children?.length ?? 0) > 0;
      const open = expanded.includes(row.id);
      out.push(
        <tr key={row.id}>
          <td style={{ paddingLeft: depth * 12 }}>
            {hasChildren ? (
              <button type="button" aria-expanded={open} onClick={() => toggleRow(row.id)}>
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

  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading rows…</p>;
  else if (rows.length === 0) content = <p aria-label={label}>No rows to show.</p>;
  else
    content = (
      <table aria-label={label}>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>{renderRows(rows, 0)}</tbody>
      </table>
    );

  return (
    <div
      data-expandable-nested-tables-root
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
