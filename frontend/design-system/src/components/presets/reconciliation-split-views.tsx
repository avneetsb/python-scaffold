export interface ReconRow {
  id: string;
  matched: boolean;
}

/** Counts matched and unmatched rows, so the reviewer sees how much is still open. */
export function reconCounts(rows: readonly ReconRow[]): { matched: number; unmatched: number } {
  const matched = rows.filter((r) => r.matched).length;
  return { matched, unmatched: rows.length - matched };
}

export interface ReconciliationSplitViewsProps {
  rows?: readonly ReconRow[];
  label?: string;
}

/** ReconciliationSplitViews: matched and unmatched items side by side, with the counts stated; nothing is dropped (ADR-0014). */
export function ReconciliationSplitViews({
  rows = [
    { id: "t1", matched: true },
    { id: "t2", matched: false },
    { id: "t3", matched: true },
  ],
  label = "Reconciliation",
}: ReconciliationSplitViewsProps) {
  if (rows.length === 0) return <p aria-label={label}>Nothing to reconcile.</p>;
  const c = reconCounts(rows);
  return (
    <div aria-label={label}>
      <section aria-label="Matched">
        <p>{c.matched} matched</p>
        <ul>
          {rows
            .filter((r) => r.matched)
            .map((r) => (
              <li key={r.id}>{r.id}</li>
            ))}
        </ul>
      </section>
      <section aria-label="Unmatched">
        <p>{c.unmatched} unmatched</p>
        <ul>
          {rows
            .filter((r) => !r.matched)
            .map((r) => (
              <li key={r.id}>{r.id}</li>
            ))}
        </ul>
      </section>
    </div>
  );
}
