import { useState, type ReactNode } from "react";
import { expectancyMinor, winRate } from "../../finance/metrics";
import { money, sum, type Money } from "../../finance/money";
import { FormField } from "../kernels/form-field";
import { formatBpsAsPercent, formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

export interface ReviewedTrade {
  /** Net P&L of the closed trade in minor units of the currency. */
  netPnlMinor: number;
  /** True when the trade followed the written plan. */
  followedPlan: boolean;
}

export interface ReviewSummary {
  taken: number;
  followed: number;
  net: Money;
  /** Average net P&L per trade; null with no trades. */
  expectancy: Money | null;
  /** Fraction of trades with positive net P&L; null with no trades. */
  winRate: number | null;
}

/** Counts, net P&L, expectancy and win rate for a day's trades, computed exactly in minor units. Pure. */
export function reviewSummary(trades: readonly ReviewedTrade[], currency: string): ReviewSummary {
  const pnl = trades.map((t) => BigInt(t.netPnlMinor));
  const expectancy = expectancyMinor(pnl);
  return {
    taken: trades.length,
    followed: trades.filter((t) => t.followedPlan).length,
    net: sum(
      trades.map((t) => money(t.netPnlMinor, currency)),
      currency,
    ),
    expectancy: expectancy === null ? null : money(expectancy, currency),
    winRate: winRate(pnl),
  };
}

/** The five review questions, asked each day in this order (research trade-review-card.md). */
const reviewChecklistItems: readonly string[] = [
  "Thesis was accurate",
  "Entry quality met the setup",
  "Emotional discipline held",
  "Exit followed the plan",
  "Outcome recorded as a category",
];

const CONTAINER_NAME = "trade-review-card";
const CONTAINER_CSS = [
  "[data-trade-review-card-root] dl { display: grid; gap: var(--ds-space-2); margin: 0; }",
  "[data-trade-review-card-root] dt { color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  "[data-trade-review-card-root] dd { margin: 0; font-variant-numeric: tabular-nums; font-weight: var(--ds-weight-semibold); }",
  "[data-trade-review-card-root] fieldset { display: grid; gap: var(--ds-space-2); margin: 0; padding: var(--ds-space-3); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-md); }",
  "[data-trade-review-card-root] fieldset label { display: flex; align-items: center; gap: var(--ds-space-2); min-height: 44px; }",
  "[data-trade-review-card-root] textarea { box-sizing: border-box; min-width: 0; width: 100%; min-height: 44px; padding: var(--ds-space-2); font: inherit; color: var(--ds-text); background: var(--ds-surface); border: 1px solid var(--ds-border-strong); border-radius: var(--ds-radius-md); }",
  "[data-trade-review-card-root] :focus-visible { outline: 2px solid var(--ds-color-brand-400); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-trade-review-card-root] dl { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--ds-space-4); }",
  ),
].join("\n");

export interface TradeReviewCardProps {
  trades?: readonly ReviewedTrade[];
  currency?: string;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

/**
 * TradeReviewCard: a daily review of the day's trades. It shows how many followed the plan, the net P&L, expectancy and
 * win rate, a five-item checklist, and the one largest mistake. No trades says so instead of showing zero P&L (ADR-0014).
 */
export function TradeReviewCard({
  trades = [
    { netPnlMinor: 12500, followedPlan: true },
    { netPnlMinor: -4000, followedPlan: false },
    { netPnlMinor: 3000, followedPlan: true },
  ],
  currency = "USD",
  label = "Trade review",
  disabled = false,
  loading = false,
  error,
}: TradeReviewCardProps) {
  const [checked, setChecked] = useState<boolean[]>(() => reviewChecklistItems.map(() => false));
  const [mistake, setMistake] = useState("");
  const summary = reviewSummary(trades, currency);
  const done = checked.filter(Boolean).length;

  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading trades…</p>;
  else
    content = (
      <>
        {trades.length === 0 ? (
          <p className="ds-surface__empty">No trades to review today.</p>
        ) : (
          <dl>
            <dt>Trades taken</dt>
            <dd>{summary.taken}</dd>
            <dt>Plan followed</dt>
            <dd>
              {summary.followed} of {summary.taken}
            </dd>
            <dt>Net P&amp;L</dt>
            <dd>{formatMoney(summary.net)}</dd>
            <dt>Expectancy per trade</dt>
            <dd>{summary.expectancy ? formatMoney(summary.expectancy) : "none yet"}</dd>
            <dt>Win rate</dt>
            <dd>
              {summary.winRate === null
                ? "none yet"
                : formatBpsAsPercent(Math.round(summary.winRate * 10000))}
            </dd>
          </dl>
        )}
        <fieldset disabled={disabled}>
          <legend>Daily checklist</legend>
          {reviewChecklistItems.map((text, index) => (
            <label key={text}>
              <input
                type="checkbox"
                checked={checked[index] === true}
                disabled={disabled}
                onChange={(e) =>
                  setChecked((current) =>
                    current.map((value, i) => (i === index ? e.target.checked : value)),
                  )
                }
              />
              {text}
            </label>
          ))}
          <p role="status">
            Checklist: {done} of {reviewChecklistItems.length} done.
          </p>
        </fieldset>
        <FormField
          label="Largest mistake today"
          description="Name one mistake and the rule that changes it."
        >
          <textarea
            rows={2}
            value={mistake}
            disabled={disabled}
            onChange={(e) => setMistake(e.target.value)}
          />
        </FormField>
      </>
    );
  return (
    <div
      data-trade-review-card-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="trade-review-card" label={label} aria-label={label} disabled={disabled}>
        {content}
      </DsSurface>
    </div>
  );
}
