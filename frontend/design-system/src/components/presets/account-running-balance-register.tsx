import { add, money, subtract, type Money } from "../../finance/money";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "account-running-balance-register";
const CONTAINER_CSS = [
  "[data-account-running-balance-register-root] table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }",
  "[data-account-running-balance-register-root] th, [data-account-running-balance-register-root] td { padding: var(--ds-space-2) var(--ds-space-1); text-align: start; }",
  "[data-account-running-balance-register-root] th { font-size: var(--ds-text-sm); color: var(--ds-text-muted); }",
  "[data-account-running-balance-register-root] td.account-running-balance-register__amount, [data-account-running-balance-register-root] th.account-running-balance-register__amount { text-align: end; }",
  "[data-account-running-balance-register-root] tfoot th, [data-account-running-balance-register-root] tfoot td { font-weight: var(--ds-weight-semibold); border-top: 1px solid var(--ds-border); }",
  "[data-account-running-balance-register-root] .account-running-balance-register__pending { color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-account-running-balance-register-root] th, [data-account-running-balance-register-root] td { padding-inline: var(--ds-space-3); }",
  ),
].join("\n");

export interface RegisterLine {
  readonly date: string;
  readonly memo: string;
  /** Minor units debited to the account; zero when there is no debit. */
  readonly debitMinor: number;
  /** Minor units credited to the account; zero when there is no credit. */
  readonly creditMinor: number;
  /** Only posted lines move the balance; a pending line is listed but not counted (research fin-ledger-ui). */
  readonly posted: boolean;
}

export interface RegisterRow {
  readonly date: string;
  readonly memo: string;
  readonly debit: Money;
  readonly credit: Money;
  /** Balance after this line, or null when the line is not posted. */
  readonly balance: Money | null;
}

export interface AccountRegister {
  readonly opening: Money;
  readonly rows: readonly RegisterRow[];
  /** Opening balance plus every posted debit minus every posted credit. */
  readonly closing: Money;
}

/**
 * The running balance of one account: each posted line's balance is the balance of the line before it plus its debit
 * minus its credit. Every figure is exact in minor units (decision D8). Pure.
 */
export function accountRegister(
  openingMinor: number,
  lines: readonly RegisterLine[],
  currency: string,
): AccountRegister {
  const opening = money(openingMinor, currency);
  let running = opening;
  const rows: RegisterRow[] = [];
  for (const line of lines) {
    const debit = money(line.debitMinor, currency);
    const credit = money(line.creditMinor, currency);
    if (line.posted) running = subtract(add(running, debit), credit);
    rows.push({
      date: line.date,
      memo: line.memo,
      debit,
      credit,
      balance: line.posted ? running : null,
    });
  }
  return { opening, rows, closing: running };
}

const DEFAULT_LINES: readonly RegisterLine[] = [
  { date: "2024-01-05", memo: "Deposit", debitMinor: 50000, creditMinor: 0, posted: true },
  { date: "2024-01-09", memo: "Card payment", debitMinor: 0, creditMinor: 12550, posted: true },
  {
    date: "2024-01-12",
    memo: "Transfer awaiting clearance",
    debitMinor: 0,
    creditMinor: 100000,
    posted: false,
  },
  { date: "2024-01-15", memo: "Refund", debitMinor: 2500, creditMinor: 0, posted: true },
];

export interface AccountRunningBalanceRegisterProps {
  lines?: readonly RegisterLine[];
  openingMinor?: number;
  currency?: string;
  label?: string;
}

function amountCell(amount: Money): string {
  return amount.minor === 0n ? "" : formatMoney(amount);
}

/**
 * AccountRunningBalanceRegister: one account's lines in date order with a running balance after each posted line.
 * Pending lines are shown as "Not posted" and do not move the balance; the closing balance is the last posted
 * balance (research fin-ledger-ui, Nasaqui). Each figure is a header-scoped table cell (APG table pattern).
 */
export function AccountRunningBalanceRegister({
  lines = DEFAULT_LINES,
  openingMinor = 100000,
  currency = "USD",
  label = "Account register",
}: AccountRunningBalanceRegisterProps) {
  const register = accountRegister(openingMinor, lines, currency);
  return (
    <div
      data-account-running-balance-register-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="account-running-balance-register" label={label} aria-label={label}>
        <table>
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Memo</th>
              <th scope="col" className="account-running-balance-register__amount">
                Debit
              </th>
              <th scope="col" className="account-running-balance-register__amount">
                Credit
              </th>
              <th scope="col" className="account-running-balance-register__amount">
                Balance
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" colSpan={4}>
                Opening balance
              </th>
              <td className="account-running-balance-register__amount">
                {formatMoney(register.opening)}
              </td>
            </tr>
            {register.rows.map((row, index) => (
              <tr key={index}>
                <td>{row.date}</td>
                <td>{row.memo}</td>
                <td className="account-running-balance-register__amount">
                  {amountCell(row.debit)}
                </td>
                <td className="account-running-balance-register__amount">
                  {amountCell(row.credit)}
                </td>
                <td className="account-running-balance-register__amount">
                  {row.balance === null ? (
                    <span className="account-running-balance-register__pending">Not posted</span>
                  ) : (
                    formatMoney(row.balance)
                  )}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={4}>
                Closing balance
              </th>
              <td className="account-running-balance-register__amount">
                {formatMoney(register.closing)}
              </td>
            </tr>
          </tfoot>
        </table>
      </DsSurface>
    </div>
  );
}
