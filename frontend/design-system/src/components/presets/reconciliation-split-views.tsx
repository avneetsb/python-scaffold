import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "recon";
const CONTAINER_CSS = [
  "[data-reconciliation-split-views-root] [data-split] { display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; }",
  "[data-reconciliation-split-views-root] li { min-height: 44px; display: flex; align-items: center; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-reconciliation-split-views-root] [data-split] { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }",
  ),
].join("\n");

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
  loading?: boolean;
  error?: string;
}

/** ReconciliationSplitViews: matched and unmatched items side by side, with the counts stated; nothing is dropped; no rows says so (ADR-0014). */
export function ReconciliationSplitViews({
  rows = [
    { id: "t1", matched: true },
    { id: "t2", matched: false },
    { id: "t3", matched: true },
  ],
  label = "Reconciliation",
  loading = false,
  error,
}: ReconciliationSplitViewsProps) {
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading reconciliation…</p>;
  else if (rows.length === 0) content = <p>Nothing to reconcile.</p>;
  else {
    const c = reconCounts(rows);
    content = (
      <div role="group" aria-label={label} data-split>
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

  return (
    <div
      data-reconciliation-split-views-root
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
