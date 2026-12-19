import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "trial";
const CONTAINER_CSS = [
  "[data-trial-balance-tables-root] th, [data-trial-balance-tables-root] td { padding: 8px; text-align: start; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-trial-balance-tables-root] th, [data-trial-balance-tables-root] td { padding: 12px; }",
  ),
].join("\n");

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
  loading?: boolean;
  error?: string;
}

/** TrialBalanceTables: every account's debit and credit with the totals; an unbalanced ledger is flagged, never hidden (ADR-0014). */
export function TrialBalanceTables({
  rows = [
    { account: "Cash", debitCents: 50000, creditCents: 0 },
    { account: "Revenue", debitCents: 0, creditCents: 50000 },
  ],
  label = "Trial balance",
  loading = false,
  error,
}: TrialBalanceTablesProps) {
  const t = trialBalance(rows);
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading trial balance…</p>;
  else if (rows.length === 0) content = <p aria-label={label}>No accounts in this ledger.</p>;
  else
    content = (
      <table aria-label={label} data-balanced={t.balanced}>
        <thead>
          <tr>
            <th scope="col">Account</th>
            <th scope="col">Debit</th>
            <th scope="col">Credit</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.account}>
              <th scope="row">{r.account}</th>
              <td>{r.debitCents}</td>
              <td>{r.creditCents}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Totals</th>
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

  return (
    <div
      data-trial-balance-tables-root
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
