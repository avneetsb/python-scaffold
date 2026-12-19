import {
  equityDrawdowns,
  validateRun,
  type BacktestRun,
  type EquityDrawdown,
} from "../../finance/backtest";
import { winRate } from "../../finance/metrics";
import { money } from "../../finance/money";
import { drawdownPercentBps } from "../../finance/trade-analytics";
import { formatBpsAsPercent, formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { benchmarkAligned, equityChangeText, isoDay, signedMoneyText } from "./backtest-figures";

const CONTAINER_NAME = "backtest-run-summary";
const CONTAINER_CSS = [
  "[data-run-summary-root] dl { display: flex; flex-wrap: wrap; gap: var(--ds-space-2) var(--ds-space-4); margin: 0; }",
  "[data-run-summary-root] dl > div { display: grid; gap: var(--ds-space-1); min-width: 7rem; }",
  "[data-run-summary-root] dt { color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  "[data-run-summary-root] dd { margin: 0; font-variant-numeric: tabular-nums; font-weight: var(--ds-weight-semibold); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-run-summary-root] dl { gap: var(--ds-space-3) var(--ds-space-6); }",
  ),
].join("\n");

export interface BacktestRunSummaryProps {
  /** The backtest result to summarize. Without a run the component states that there is none. */
  run?: BacktestRun;
  loading?: boolean;
  error?: string;
}

/**
 * BacktestRunSummary: the one-screen summary of a backtest run, before any chart. It states the period, the start and
 * end equity, the change, the deepest drawdown from the running peak, the win rate of the closed trades, the change of
 * the benchmark and the protocol the run recorded. A run that fails the result schema shows its problems and no
 * figures, because a run with no recorded protocol is not comparable (research fin-backtest-presentation.md).
 */
export function BacktestRunSummary({ run, loading = false, error }: BacktestRunSummaryProps) {
  const problems = run ? validateRun(run) : [];
  const equity = run?.equity ?? [];
  const start = equity[0];
  const end = equity[equity.length - 1];
  const figures = run && problems.length === 0 && start && end ? { run, start, end } : null;
  const currency = run?.currency ?? "USD";
  const fmt = (minor: bigint) => formatMoney(money(minor, currency));

  return (
    <div
      data-run-summary-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <section aria-label="Backtest run summary" aria-busy={loading}>
        {loading ? <p role="status">Loading run summary…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error && !run ? <p>No backtest run to summarize.</p> : null}
        {!loading && !error && run && problems.length > 0 ? (
          <div role="alert">
            <p>The run fails the result schema, so its figures are not shown.</p>
            <ul>
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {!loading && !error && figures ? (
          <>
            <p>{`Run ${figures.run.runId}, ${isoDay(figures.start.timeMs)} to ${isoDay(figures.end.timeMs)}: ${figures.run.trades.length} closed ${figures.run.trades.length === 1 ? "trade" : "trades"}.`}</p>
            <dl>
              <div>
                <dt>Start equity</dt>
                <dd>{fmt(figures.start.equityMinor)}</dd>
              </div>
              <div>
                <dt>End equity</dt>
                <dd>{fmt(figures.end.equityMinor)}</dd>
              </div>
              <div>
                <dt>Change</dt>
                <dd>
                  {equityChangeText(figures.start.equityMinor, figures.end.equityMinor, currency)}
                </dd>
              </div>
              <div>
                <dt>Max drawdown</dt>
                <dd>{maxDrawdownText(figures.run, fmt)}</dd>
              </div>
              <div>
                <dt>Win rate</dt>
                <dd>{winRateText(figures.run)}</dd>
              </div>
              <div>
                <dt>Closed P&amp;L</dt>
                <dd>{signedMoneyText(closedPnl(figures.run), currency)}</dd>
              </div>
              <div>
                <dt>Benchmark</dt>
                <dd>{benchmarkText(figures.run, currency)}</dd>
              </div>
            </dl>
            <ul aria-label="Run parameters">
              {Object.keys(figures.run.parameters)
                .sort()
                .map((key) => (
                  <li key={key}>{`${key} = ${String(figures.run.parameters[key])}`}</li>
                ))}
            </ul>
          </>
        ) : null}
      </section>
    </div>
  );
}

function closedPnl(run: BacktestRun): bigint {
  return run.trades.reduce((total, t) => total + t.netPnlMinor, 0n);
}

function winRateText(run: BacktestRun): string {
  const rate = winRate(run.trades.map((t) => t.netPnlMinor));
  return rate === null ? "n/a" : formatBpsAsPercent(Math.round(rate * 10000));
}

function maxDrawdownText(run: BacktestRun, fmt: (minor: bigint) => string): string {
  // The latest point of the deepest fall, as deepestDrawdown in trade-analytics breaks ties.
  const deepest = equityDrawdowns(run.equity).reduce<EquityDrawdown | undefined>(
    (worst, p) => (worst === undefined || p.fallMinor >= worst.fallMinor ? p : worst),
    undefined,
  );
  if (!deepest || deepest.fallMinor === 0n) return "None: equity never fell below its peak.";
  const bps = drawdownPercentBps(deepest);
  const percent = bps === null ? "n/a" : formatBpsAsPercent(bps);
  return `${fmt(deepest.fallMinor)} (${percent}) below peak ${fmt(deepest.peakMinor)}, on ${isoDay(deepest.timeMs)}.`;
}

function benchmarkText(run: BacktestRun, currency: string): string {
  const first = run.benchmark[0];
  const last = run.benchmark[run.benchmark.length - 1];
  if (!first || !last) return "No benchmark supplied.";
  if (!benchmarkAligned(run)) return "Benchmark is not on the strategy's time base.";
  return equityChangeText(first.equityMinor, last.equityMinor, currency);
}
