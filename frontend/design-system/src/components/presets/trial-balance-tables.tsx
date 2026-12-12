export interface TrialBalanceRow {
  account: string;
  debitCents: number;
  creditCents: number;
}

/** Totals in whole cents and whether debits equal credits; a balanced ledger is the only one that is reported as balanced. */
export function trialBalance(rows: readonly TrialBalanceRow[]): {
  debits: number;
  credits: number;
  balanced: boolean;
} {
  const debits = rows.reduce(
    (s, r) => s + (Number.isFinite(r.debitCents) ? Math.round(r.debitCents) : 0),
    0,
  );
  const credits = rows.reduce(
    (s, r) => s + (Number.isFinite(r.creditCents) ? Math.round(r.creditCents) : 0),
    0,
  );
  return { debits, credits, balanced: debits === credits };
}

export interface TrialBalanceTablesProps {
  rows?: readonly TrialBalanceRow[];
  label?: string;
}

/** TrialBalanceTables: every account's debit and credit with the totals; an unbalanced ledger is flagged, never hidden (ADR-0014). */
export function TrialBalanceTables({
  rows = [
    { account: "Cash", debitCents: 50000, creditCents: 0 },
    { account: "Revenue", debitCents: 0, creditCents: 50000 },
  ],
  label = "Trial balance",
}: TrialBalanceTablesProps) {
  const t = trialBalance(rows);
  if (rows.length === 0) return <p aria-label={label}>No accounts in this ledger.</p>;
  return (
    <table aria-label={label} data-balanced={t.balanced}>
      <tbody>
        {rows.map((r) => (
          <tr key={r.account}>
            <td>{r.account}</td>
            <td>{r.debitCents}</td>
            <td>{r.creditCents}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <td>Totals</td>
          <td>{t.debits}</td>
          <td>{t.credits}</td>
        </tr>
        {t.balanced ? null : (
          <tr role="alert">
            <td colSpan={3}>Debits and credits differ by {Math.abs(t.debits - t.credits)}</td>
          </tr>
        )}
      </tfoot>
    </table>
  );
}
