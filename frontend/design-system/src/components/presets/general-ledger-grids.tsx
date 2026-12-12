import { runningBalance } from "./transaction-feeds";

export interface LedgerLine {
  id: string;
  amountCents: number;
}

/** The ledger for one account: each line with the balance after it, starting from the opening balance. */
export function ledgerRows(
  opening: number,
  lines: readonly LedgerLine[],
): { id: string; balance: number }[] {
  return runningBalance(opening, lines);
}

export interface GeneralLedgerGridsProps {
  account?: string;
  opening?: number;
  lines?: readonly LedgerLine[];
}

/** GeneralLedgerGrids: one account's movements with the running balance after each, so the closing figure can be checked (ADR-0014). */
export function GeneralLedgerGrids({
  account = "Cash",
  opening = 10000,
  lines = [
    { id: "L1", amountCents: -2500 },
    { id: "L2", amountCents: 4000 },
  ],
}: GeneralLedgerGridsProps) {
  const rows = ledgerRows(opening, lines);
  const closing = rows.length > 0 ? (rows[rows.length - 1]?.balance ?? opening) : opening;
  return (
    <table aria-label={`${account} ledger`}>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <td>{r.id}</td>
            <td>{r.balance}</td>
          </tr>
        ))}
        <tr>
          <td>Closing</td>
          <td>{closing}</td>
        </tr>
      </tbody>
    </table>
  );
}
