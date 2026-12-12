import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "ledger";
const CONTAINER_CSS = [
  "[data-general-ledger-grids-root] th, [data-general-ledger-grids-root] td { padding: 8px; text-align: start; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-general-ledger-grids-root] th, [data-general-ledger-grids-root] td { padding: 12px; }",
  ),
].join("\n");

export interface LedgerLine {
  id: string;
  amountCents: number;
}

/** The ledger for one account: each line with the balance after it, starting from the opening balance. Non-finite amounts count as zero. */
export function ledgerRows(
  opening: number,
  lines: readonly LedgerLine[],
): { id: string; balance: number }[] {
  let balance = opening;
  return lines.map((line) => {
    balance += Number.isFinite(line.amountCents) ? line.amountCents : 0;
    return { id: line.id, balance };
  });
}

export interface GeneralLedgerGridsProps {
  account?: string;
  opening?: number;
  lines?: readonly LedgerLine[];
  loading?: boolean;
  error?: string;
}

/** GeneralLedgerGrids: one account's movements with the running balance after each, so the closing figure can be checked; no movements says so (ADR-0014). */
export function GeneralLedgerGrids({
  account = "Cash",
  opening = 10000,
  lines = [
    { id: "L1", amountCents: -2500 },
    { id: "L2", amountCents: 4000 },
  ],
  loading = false,
  error,
}: GeneralLedgerGridsProps) {
  const rows = ledgerRows(opening, lines);
  const closing = rows.length > 0 ? (rows[rows.length - 1]?.balance ?? opening) : opening;
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading ledger…</p>;
  else
    content = (
      <table aria-label={`${account} ledger`}>
        <thead>
          <tr>
            <th scope="col">Line</th>
            <th scope="col">Balance</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={2}>No movements in this period.</td>
            </tr>
          ) : (
            rows.map((r) => (
              <tr key={r.id}>
                <td>{r.id}</td>
                <td>{r.balance}</td>
              </tr>
            ))
          )}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Closing</th>
            <td>{closing}</td>
          </tr>
        </tfoot>
      </table>
    );

  return (
    <div
      data-general-ledger-grids-root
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
