import { add, money, subtract, type Money } from "../../finance/money";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "ledger-balance-summary";
const CONTAINER_CSS = [
  "[data-ledger-balance-summary-root] dl { display: flex; flex-wrap: wrap; gap: var(--ds-space-2) var(--ds-space-4); margin: 0; }",
  "[data-ledger-balance-summary-root] dl > div { display: grid; gap: var(--ds-space-1); min-width: 8rem; }",
  "[data-ledger-balance-summary-root] dt { color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  "[data-ledger-balance-summary-root] dd { margin: 0; font-variant-numeric: tabular-nums; font-weight: var(--ds-weight-semibold); }",
  "[data-ledger-balance-summary-root] .ledger-balance-summary__status { margin: var(--ds-space-3) 0 0; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-ledger-balance-summary-root] dl { gap: var(--ds-space-3) var(--ds-space-6); }",
  ),
].join("\n");

export interface LedgerBalanceInput {
  readonly openingMinor: number;
  /** Total debits posted in the period, in minor units. */
  readonly debitsMinor: number;
  /** Total credits posted in the period, in minor units. */
  readonly creditsMinor: number;
  /** The closing balance on the statement, when one is supplied to check against. */
  readonly statementClosingMinor?: number;
}

export interface LedgerBalance {
  readonly opening: Money;
  readonly debits: Money;
  readonly credits: Money;
  /** Opening plus debits minus credits. Exact. */
  readonly closing: Money;
  readonly statementClosing: Money | null;
  /** Closing minus the statement closing; null when no statement figure was supplied. */
  readonly difference: Money | null;
}

/**
 * The closing balance a ledger derives from its opening balance and posted totals, and its difference from the
 * statement closing when one is supplied. Every figure is exact in minor units (decision D8). Pure.
 */
export function ledgerBalance(input: LedgerBalanceInput, currency: string): LedgerBalance {
  const opening = money(input.openingMinor, currency);
  const debits = money(input.debitsMinor, currency);
  const credits = money(input.creditsMinor, currency);
  const closing = subtract(add(opening, debits), credits);
  const statementClosing =
    input.statementClosingMinor === undefined ? null : money(input.statementClosingMinor, currency);
  return {
    opening,
    debits,
    credits,
    closing,
    statementClosing,
    difference: statementClosing === null ? null : subtract(closing, statementClosing),
  };
}

function balanceStatus(balance: LedgerBalance): string {
  if (balance.difference === null) return "No statement balance to check against.";
  if (balance.difference.minor === 0n) return "Matches the statement closing balance.";
  const off = balance.difference.minor < 0n ? -balance.difference.minor : balance.difference.minor;
  return `Off by ${formatMoney(money(off, balance.difference.currency))} from the statement closing balance.`;
}

export interface LedgerBalanceSummaryProps extends Partial<LedgerBalanceInput> {
  currency?: string;
  label?: string;
}

/**
 * LedgerBalanceSummary: opening balance, posted debits and credits, the closing balance the ledger derives, and the
 * statement closing it is checked against. The status line says whether they match or by how much they differ, so
 * the books are never forced to agree (research fin-ledger-ui, Punji, Lopifi).
 */
export function LedgerBalanceSummary({
  openingMinor = 100000,
  debitsMinor = 65000,
  creditsMinor = 12550,
  statementClosingMinor = 152450,
  currency = "USD",
  label = "Ledger balance summary",
}: LedgerBalanceSummaryProps) {
  const balance = ledgerBalance(
    { openingMinor, debitsMinor, creditsMinor, statementClosingMinor },
    currency,
  );
  return (
    <div
      data-ledger-balance-summary-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="ledger-balance-summary" label={label} aria-label={label}>
        <dl>
          <div>
            <dt>Opening balance</dt>
            <dd>{formatMoney(balance.opening)}</dd>
          </div>
          <div>
            <dt>Debits</dt>
            <dd>{formatMoney(balance.debits)}</dd>
          </div>
          <div>
            <dt>Credits</dt>
            <dd>{formatMoney(balance.credits)}</dd>
          </div>
          <div>
            <dt>Closing balance</dt>
            <dd>{formatMoney(balance.closing)}</dd>
          </div>
          {balance.statementClosing === null ? null : (
            <div>
              <dt>Statement closing</dt>
              <dd>{formatMoney(balance.statementClosing)}</dd>
            </div>
          )}
        </dl>
        <p role="status" className="ledger-balance-summary__status">
          {balanceStatus(balance)}
        </p>
      </DsSurface>
    </div>
  );
}
