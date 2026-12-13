import { useState, type KeyboardEvent } from "react";
import { equityDrawdowns, validateRun, type BacktestRun } from "../../finance/backtest";
import { money } from "../../finance/money";
import { formatMoney } from "../kernels/number-format";
import { containerRule } from "../kernels/responsive";
import { benchmarkAligned, isoDay, signedMoneyText } from "./backtest-figures";

const CONTAINER_NAME = "historical-replay-scrubber";
const CONTAINER_CSS = [
  "[data-replay-root] [role='slider'] { min-height: 44px; outline-offset: 2px; }",
  "[data-replay-root] [role='slider']:focus-visible { outline: 2px solid var(--ds-color-brand-600); }",
  "[data-replay-root] dl { display: flex; flex-wrap: wrap; gap: var(--ds-space-2) var(--ds-space-4); margin: 0; }",
  "[data-replay-root] dl > div { display: grid; gap: var(--ds-space-1); min-width: 7rem; }",
  "[data-replay-root] dt { color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  "[data-replay-root] dd { margin: 0; font-variant-numeric: tabular-nums; font-weight: var(--ds-weight-semibold); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-replay-root] dl { gap: var(--ds-space-3) var(--ds-space-6); }",
  ),
].join("\n");

/**
 * What a replay shows at one point in time. Point-in-time: a trade is realized only once it has closed by that time,
 * and it is open before then. The replay never shows a later result.
 */
export interface ReplayState {
  readonly timeMs: number;
  readonly equityMinor: bigint;
  readonly peakMinor: bigint;
  readonly fallMinor: bigint;
  /** The benchmark at this time, or null when none is supplied or it is on another time base. */
  readonly benchmarkMinor: bigint | null;
  readonly closedCount: number;
  readonly realizedMinor: bigint;
  readonly openCount: number;
}

/** The replay state at an index of the run's equity series. Null when the index is outside the series. Pure. */
export function replayStateAt(run: BacktestRun, index: number): ReplayState | null {
  const point = run.equity[index];
  const drawdown = equityDrawdowns(run.equity)[index];
  if (!point || !drawdown) return null;
  const closed = run.trades.filter((t) => t.closeMs <= point.timeMs);
  const open = run.trades.filter((t) => t.openMs <= point.timeMs && t.closeMs > point.timeMs);
  const bench = benchmarkAligned(run) ? run.benchmark[index] : undefined;
  return {
    timeMs: point.timeMs,
    equityMinor: point.equityMinor,
    peakMinor: drawdown.peakMinor,
    fallMinor: drawdown.fallMinor,
    benchmarkMinor: bench ? bench.equityMinor : null,
    closedCount: closed.length,
    realizedMinor: closed.reduce((total, t) => total + t.netPnlMinor, 0n),
    openCount: open.length,
  };
}

export interface HistoricalReplayScrubberProps {
  run?: BacktestRun;
  /** Index of the equity point shown when the replay first renders. Defaults to the first point. */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  loading?: boolean;
  error?: string;
}

/**
 * HistoricalReplayScrubber: steps through a finished run one equity point at a time and shows what was known at that
 * point: the equity, its fall from the running peak, the benchmark, the trades closed so far with their realized P&L,
 * and the trades still open. It is a slider over the points: Right and Up move forward, Left and Down back, Home to
 * the first point and End to the last. The value text gives the same figures in words (research
 * fin-backtest.md, fin-backtest-presentation.md).
 */
export function HistoricalReplayScrubber({
  run,
  defaultIndex = 0,
  onIndexChange,
  loading = false,
  error,
}: HistoricalReplayScrubberProps) {
  const [selected, setSelected] = useState(defaultIndex);
  const problems = run ? validateRun(run) : [];
  const ready = run !== undefined && problems.length === 0;
  const last = Math.max((run?.equity.length ?? 0) - 1, 0);
  const index = Math.min(Math.max(selected, 0), last);
  const currency = run?.currency ?? "USD";
  const state = run && ready ? replayStateAt(run, index) : null;

  const move = (next: number) => {
    const clamped = Math.min(Math.max(next, 0), last);
    setSelected(clamped);
    onIndexChange?.(clamped);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      Home: 0,
      End: last,
    };
    const next = keys[event.key];
    if (next === undefined || !state) return;
    event.preventDefault();
    move(next);
  };

  return (
    <div
      data-replay-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <section aria-label="Historical replay" aria-busy={loading}>
        {loading ? <p role="status">Loading replay…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error && !run ? <p>No backtest run to replay.</p> : null}
        {!loading && !error && run && problems.length > 0 ? (
          <div role="alert">
            <p>The run fails the result schema, so it cannot be replayed.</p>
            <ul>
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {!loading && !error && run && state ? (
          <div
            role="slider"
            tabIndex={0}
            aria-label={`${run.runId}: replay position`}
            aria-valuemin={0}
            aria-valuemax={last}
            aria-valuenow={index}
            aria-valuetext={replayText(state, currency)}
            onKeyDown={onKeyDown}
          >
            <dl>
              <div>
                <dt>Day</dt>
                <dd>{isoDay(state.timeMs)}</dd>
              </div>
              <div>
                <dt>Equity</dt>
                <dd>{formatMoney(money(state.equityMinor, currency))}</dd>
              </div>
              <div>
                <dt>Below peak</dt>
                <dd>{formatMoney(money(state.fallMinor, currency))}</dd>
              </div>
              <div>
                <dt>Benchmark</dt>
                <dd>
                  {state.benchmarkMinor === null
                    ? "n/a"
                    : formatMoney(money(state.benchmarkMinor, currency))}
                </dd>
              </div>
              <div>
                <dt>Closed trades</dt>
                <dd>{state.closedCount}</dd>
              </div>
              <div>
                <dt>Realized P&amp;L</dt>
                <dd>{signedMoneyText(state.realizedMinor, currency)}</dd>
              </div>
              <div>
                <dt>Open trades</dt>
                <dd>{state.openCount}</dd>
              </div>
            </dl>
          </div>
        ) : null}
      </section>
    </div>
  );
}

/** The replay position in words, used as the slider's value text. */
export function replayText(state: ReplayState, currency: string): string {
  const fmt = (minor: bigint) => formatMoney(money(minor, currency));
  const fall = state.fallMinor === 0n ? "at its peak" : `${fmt(state.fallMinor)} below its peak`;
  const benchmark = state.benchmarkMinor === null ? "" : `, benchmark ${fmt(state.benchmarkMinor)}`;
  return `${isoDay(state.timeMs)}: equity ${fmt(state.equityMinor)}, ${fall}${benchmark}, ${state.closedCount} closed ${state.closedCount === 1 ? "trade" : "trades"} with realized ${signedMoneyText(state.realizedMinor, currency)}, ${state.openCount} open.`;
}
