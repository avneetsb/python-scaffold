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
}

/** PivotTables: totals grouped by a key, so a long list reads as a summary (ADR-0014). */
export function PivotTables({
  records = [
    { group: "Travel", amount: 120 },
    { group: "Food", amount: 45 },
    { group: "Travel", amount: 80 },
  ],
  label = "Spend by category",
}: PivotTablesProps) {
  return (
    <table aria-label={label}>
      <tbody>
        {pivotSums(records).map((row) => (
          <tr key={row.group}>
            <td>{row.group}</td>
            <td>{row.total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
