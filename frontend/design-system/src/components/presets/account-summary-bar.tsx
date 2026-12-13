import { add, money, type Money } from "../../finance/money";
import { roundDiv } from "../../finance/pnl";
import { formatBpsAsPercent, formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "account-summary-bar";
const CONTAINER_CSS = [
  "[data-account-summary-bar-root] dl { display: flex; flex-wrap: wrap; gap: var(--ds-space-2) var(--ds-space-4); margin: 0; }",
  "[data-account-summary-bar-root] dl > div { display: grid; gap: var(--ds-space-1); min-width: 8rem; }",
  "[data-account-summary-bar-root] dt { color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  "[data-account-summary-bar-root] dd { margin: 0; font-variant-numeric: tabular-nums; font-weight: var(--ds-weight-semibold); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-account-summary-bar-root] dl { gap: var(--ds-space-3) var(--ds-space-6); }",
  ),
].join("\n");

export interface AccountSummaryInput {
  readonly cashMinor: number;
  readonly positionsValueMinor: number;
  readonly dayPnlMinor: number;
  readonly marginUsedMinor: number;
}

export interface AccountSummary {
  readonly cash: Money;
  readonly positionsValue: Money;
  /** Cash plus positions value. Exact. */
  readonly equity: Money;
  readonly dayPnl: Money;
  readonly marginUsed: Money;
  /** Margin used as basis points of equity, half away from zero; null when equity is not positive. */
  readonly marginBps: bigint | null;
}

/**
 * Account summary figures in one currency: equity is cash plus positions value, and margin is shown as a share of
 * equity in basis points. All sums are exact (decision D8). Pure.
 */
export function accountSummary(input: AccountSummaryInput, currency: string): AccountSummary {
  const cash = money(input.cashMinor, currency);
  const positionsValue = money(input.positionsValueMinor, currency);
  const equity = add(cash, positionsValue);
  const marginUsed = money(input.marginUsedMinor, currency);
  return {
    cash,
    positionsValue,
    equity,
    dayPnl: money(input.dayPnlMinor, currency),
    marginUsed,
    marginBps: equity.minor > 0n ? roundDiv(marginUsed.minor * 10000n, equity.minor) : null,
  };
}

const DEFAULT_INPUT: AccountSummaryInput = {
  cashMinor: 500000,
  positionsValueMinor: 1025000,
  dayPnlMinor: 25000,
  marginUsedMinor: 381250,
};

export interface AccountSummaryBarProps extends Partial<AccountSummaryInput> {
  currency?: string;
  label?: string;
}

/**
 * AccountSummaryBar: cash, positions value, equity, day P&L and margin used in one row of labeled figures. Each
 * figure is a term and its value, so a screen reader hears the name with the number. Equity and margin are derived
 * exactly; margin shows "n/a" when equity is not positive.
 */
export function AccountSummaryBar({
  cashMinor = DEFAULT_INPUT.cashMinor,
  positionsValueMinor = DEFAULT_INPUT.positionsValueMinor,
  dayPnlMinor = DEFAULT_INPUT.dayPnlMinor,
  marginUsedMinor = DEFAULT_INPUT.marginUsedMinor,
  currency = "USD",
  label = "Account summary",
}: AccountSummaryBarProps) {
  const s = accountSummary(
    { cashMinor, positionsValueMinor, dayPnlMinor, marginUsedMinor },
    currency,
  );
  const dayPnlSign = s.dayPnl.minor > 0n ? "+" : "";
  return (
    <div
      data-account-summary-bar-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="account-summary-bar" label={label} aria-label={label}>
        <dl>
          <div>
            <dt>Cash</dt>
            <dd>{formatMoney(s.cash)}</dd>
          </div>
          <div>
            <dt>Positions value</dt>
            <dd>{formatMoney(s.positionsValue)}</dd>
          </div>
          <div>
            <dt>Equity</dt>
            <dd>{formatMoney(s.equity)}</dd>
          </div>
          <div>
            <dt>Day P&amp;L</dt>
            <dd>
              {dayPnlSign}
              {formatMoney(s.dayPnl)}
            </dd>
          </div>
          <div>
            <dt>Margin used</dt>
            <dd>
              {s.marginBps === null
                ? "n/a"
                : `${formatBpsAsPercent(Number(s.marginBps))} of equity`}
            </dd>
          </div>
        </dl>
      </DsSurface>
    </div>
  );
}
