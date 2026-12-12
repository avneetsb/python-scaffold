import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "journal";
const CONTAINER_CSS = [
  "[data-double-entry-journal-tables-root] td { padding: 8px; text-align: start; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-double-entry-journal-tables-root] td { padding: 12px; }",
  ),
].join("\n");

export interface JournalEntry {
  id: string;
  debitCents: number;
  creditCents: number;
}

/** An entry balances only when its debit and credit are equal; the difference is reported, never hidden. */
export function entryBalance(entry: JournalEntry): { balanced: boolean; difference: number } {
  const d = Number.isFinite(entry.debitCents) ? Math.round(entry.debitCents) : 0;
  const c = Number.isFinite(entry.creditCents) ? Math.round(entry.creditCents) : 0;
  return { balanced: d === c, difference: d - c };
}

export interface DoubleEntryJournalTablesProps {
  entries?: readonly JournalEntry[];
  label?: string;
  loading?: boolean;
  error?: string;
}

/** DoubleEntryJournalTables: each journal entry shows its debit and credit, and an unbalanced entry is flagged (ADR-0014). */
export function DoubleEntryJournalTables({
  entries = [
    { id: "J-1", debitCents: 5000, creditCents: 5000 },
    { id: "J-2", debitCents: 1200, creditCents: 1000 },
  ],
  label = "Journal",
  loading = false,
  error,
}: DoubleEntryJournalTablesProps) {
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading journal entries…</p>;
  else if (entries.length === 0)
    content = <p aria-label={label}>No journal entries for this period.</p>;
  else
    content = (
      <table aria-label={label}>
        <tbody>
          {entries.map((e) => {
            const b = entryBalance(e);
            return (
              <tr key={e.id} data-balanced={b.balanced}>
                <td>{e.id}</td>
                <td>{e.debitCents}</td>
                <td>{e.creditCents}</td>
                <td>{b.balanced ? "Balanced" : `Off by ${Math.abs(b.difference)}`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );

  return (
    <div
      data-double-entry-journal-tables-root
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
