import { money } from "../../finance/money";
import { pnlSummary } from "../../finance/trade-analytics";
import { formatBpsAsPercent, formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "performance-kpi-grid";
const CONTAINER_CSS = [
  "[data-kpi-grid-root] dl { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--ds-space-3); margin: 0; }",
  "[data-kpi-grid-root] dt { color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  "[data-kpi-grid-root] dd { margin: 0; font-size: var(--ds-text-lg); font-weight: var(--ds-weight-semibold); font-variant-numeric: tabular-nums; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-kpi-grid-root] dl { grid-template-columns: repeat(3, minmax(0, 1fr)); }",
  ),
].join("\n");

export interface PerformanceKPIGridProps {
  /** Net P&L of each closed trade in minor units (integers). */
  netPnlMinor?: readonly number[];
  /** ISO 4217 code; sets the minor-unit exponent. */
  currency?: string;
  loading?: boolean;
  error?: string;
}

const ratio = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * PerformanceKPIGrid: the headline statistics of closed trades, each figure from the metrics library. A statistic
 * with no defined value says why, rather than showing zero (research fin-analytics.md).
 */
export function PerformanceKPIGrid({
  netPnlMinor = [10000, -5000, 20000, -30000],
  currency = "USD",
  loading = false,
  error,
}: PerformanceKPIGridProps) {
  const fmt = (minor: bigint) => formatMoney(money(minor, currency));
  const s = pnlSummary(netPnlMinor);
  const tiles: { label: string; value: string }[] = [
    { label: "Closed trades", value: String(s.count) },
    { label: "Net P&L", value: fmt(s.netMinor) },
    {
      label: "Win rate",
      value:
        s.winRate === null ? "No closed trades" : formatBpsAsPercent(Math.round(s.winRate * 10000)),
    },
    {
      label: "Expectancy per trade",
      value: s.expectancyMinor === null ? "No closed trades" : fmt(s.expectancyMinor),
    },
    {
      label: "Profit factor",
      value:
        s.profitFactor === null
          ? s.count === 0
            ? "No closed trades"
            : "No losing trades"
          : ratio.format(s.profitFactor),
    },
    { label: "Max drawdown", value: fmt(s.maxDrawdownMinor) },
  ];

  return (
    <div
      data-kpi-grid-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <section aria-label="Performance KPIs" aria-busy={loading}>
        {loading ? <p role="status">Loading performance KPIs…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error ? (
          <dl>
            {tiles.map((tile) => (
              <div key={tile.label}>
                <dt>{tile.label}</dt>
                <dd>{tile.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </section>
    </div>
  );
}
