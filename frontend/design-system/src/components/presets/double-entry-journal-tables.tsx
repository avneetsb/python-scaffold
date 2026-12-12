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
}

/** DoubleEntryJournalTables: each journal entry shows its debit and credit, and an unbalanced entry is flagged (ADR-0014). */
export function DoubleEntryJournalTables({
  entries = [
    { id: "J-1", debitCents: 5000, creditCents: 5000 },
    { id: "J-2", debitCents: 1200, creditCents: 1000 },
  ],
  label = "Journal",
}: DoubleEntryJournalTablesProps) {
  if (entries.length === 0) return <p aria-label={label}>No journal entries for this period.</p>;
  return (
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
}
