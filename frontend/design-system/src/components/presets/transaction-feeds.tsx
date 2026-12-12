export interface Transaction {
  id: string;
  amountCents: number;
}

/** Running balance after each transaction, in order, starting from the opening balance. */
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

export interface TransactionFeedsProps {
  opening?: number;
  transactions?: readonly Transaction[];
  label?: string;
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
  label = "Transactions",
}: TransactionFeedsProps) {
  if (transactions.length === 0) return <p aria-label={label}>No transactions in this period.</p>;
  return (
    <ol aria-label={label}>
      {runningBalance(opening, transactions).map((row, i) => (
        <li key={row.id} data-balance={row.balance}>
          {transactions[i]?.id}: {row.balance}
        </li>
      ))}
    </ol>
  );
}
