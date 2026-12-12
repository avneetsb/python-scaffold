import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "pivot";
const CONTAINER_CSS = [
  "[data-pivot-tables-root] th, [data-pivot-tables-root] td { padding: 8px; text-align: start; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-pivot-tables-root] th, [data-pivot-tables-root] td { padding: 12px; }",
  ),
].join("\n");

export interface PivotRecord {
  group: string;
  amount: number;
}

/** Sums the amount for each group, keeping first-seen order; non-finite amounts count as zero. */
export function pivotSums(records: readonly PivotRecord[]): { group: string; total: number }[] {
  const order: string[] = [];
  const totals = new Map<string, number>();
  for (const r of records) {
    if (!totals.has(r.group)) {
      order.push(r.group);
      totals.set(r.group, 0);
    }
    totals.set(r.group, (totals.get(r.group) ?? 0) + (Number.isFinite(r.amount) ? r.amount : 0));
  }
  return order.map((group) => ({ group, total: totals.get(group) ?? 0 }));
}

export interface PivotTablesProps {
  records?: readonly PivotRecord[];
  label?: string;
  loading?: boolean;
  error?: string;
}

/** PivotTables: totals grouped by a key, with a grand total, so a long list reads as a summary; no records says so (ADR-0014). */
export function PivotTables({
  records = [
    { group: "Travel", amount: 120 },
    { group: "Food", amount: 45 },
    { group: "Travel", amount: 80 },
  ],
  label = "Spend by category",
  loading = false,
  error,
}: PivotTablesProps) {
  const sums = pivotSums(records);
  const grand = sums.reduce((s, row) => s + row.total, 0);
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Summarizing records…</p>;
  else if (sums.length === 0) content = <p>No records to summarize.</p>;
  else
    content = (
      <table aria-label={label}>
        <thead>
          <tr>
            <th scope="col">Group</th>
            <th scope="col" style={{ textAlign: "end" }}>
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {sums.map((row) => (
            <tr key={row.group}>
              <th scope="row">{row.group}</th>
              <td style={{ textAlign: "end" }}>{row.total}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">All groups</th>
            <td style={{ textAlign: "end" }}>{grand}</td>
          </tr>
        </tfoot>
      </table>
    );

  return (
    <div
      data-pivot-tables-root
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
