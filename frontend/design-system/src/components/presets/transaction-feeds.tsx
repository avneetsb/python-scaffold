import type { ReactNode } from "react";
import { money } from "../../finance/money";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

export interface Transaction {
  id: string;
  /** Signed amount in minor units of the currency (e.g. cents for USD). */
  amountCents: number;
}

/** Running balance after each transaction, in order, starting from the opening balance (minor units). */
export function runningBalance(
  opening: number,
  txs: readonly Transaction[],
): { id: string; balance: number }[] {
  let balance = opening;
  return txs.map((t) => {
    balance += t.amountCents;
    return { id: t.id, balance };
  });
}

const CONTAINER_NAME = "transaction-feeds";
const CONTAINER_CSS = [
  "[data-transaction-feeds-root] ol { display: grid; gap: var(--ds-space-2); margin: 0; padding-inline-start: var(--ds-space-4); }",
  "[data-transaction-feeds-root] li { font-variant-numeric: tabular-nums; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-transaction-feeds-root] ol { gap: var(--ds-space-3); }",
  ),
].join("\n");

export interface TransactionFeedsProps {
  /** Opening balance in minor units of the currency. */
  opening?: number;
  transactions?: readonly Transaction[];
  currency?: string;
  label?: string;
  loading?: boolean;
  error?: string;
}

/**
 * TransactionFeeds: a list of movements with the balance after each one, so the reader can follow the total (ADR-0014).
 * A period with no movements says so, rather than showing an empty list beside an opening balance.
 */
export function TransactionFeeds({
  opening = 10000,
  transactions = [
    { id: "t1", amountCents: -2500 },
    { id: "t2", amountCents: 4000 },
  ],
  currency = "USD",
  label = "Transactions",
  loading = false,
  error,
}: TransactionFeedsProps) {
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading transactions…</p>;
  else if (transactions.length === 0)
    content = <p className="ds-surface__empty">No transactions in this period.</p>;
  else
    content = (
      <ol>
        {runningBalance(opening, transactions).map((row) => (
          <li key={row.id} data-balance={row.balance}>
            {row.id}: {formatMoney(money(row.balance, currency))}
          </li>
        ))}
      </ol>
    );
  return (
    <div
      data-transaction-feeds-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="transaction-feeds" label={label} aria-label={label}>
        {content}
      </DsSurface>
    </div>
  );
}
