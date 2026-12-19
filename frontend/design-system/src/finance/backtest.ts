/**
 * Backtest result schema: runs, equity, trades, parameters and benchmark.
 *
 * Pure TypeScript, no React. `validateRun` returns every problem it finds
 * rather than the first one, so a bad result can be reported in full. Money
 * values are integer minor units (bigint); times are epoch milliseconds in
 * ascending order. A run must carry its parameters so that two runs are
 * comparable only when their protocol is the same (fin-backtest research).
 */

export interface EquityPoint {
  readonly timeMs: number;
  readonly equityMinor: bigint;
}

export interface Trade {
  readonly openMs: number;
  readonly closeMs: number;
  readonly netPnlMinor: bigint;
}

export interface BacktestRun {
  readonly runId: string;
  readonly parameters: Readonly<Record<string, string | number | boolean>>;
  readonly equity: readonly EquityPoint[];
  readonly trades: readonly Trade[];
  readonly benchmark: readonly EquityPoint[]; // same time base as equity, may be empty
  readonly currency: string;
}

/** Every schema problem in a run. An empty array means the run is valid. Pure. */
export function validateRun(run: BacktestRun): string[] {
  const problems: string[] = [];
  if (run.runId.trim().length === 0) problems.push("runId is empty");
  if (!/^[A-Z]{3}$/.test(run.currency))
    problems.push(`currency is not an ISO code: ${run.currency}`);
  if (Object.keys(run.parameters).length === 0)
    problems.push("parameters are empty: the protocol is not recorded");
  if (run.equity.length === 0) problems.push("equity series is empty");
  checkAscending(run.equity, "equity", problems);
  checkAscending(run.benchmark, "benchmark", problems);
  run.trades.forEach((t, i) => {
    if (t.closeMs < t.openMs) problems.push(`trade ${i} closes before it opens`);
  });
  return problems;
}

function checkAscending(series: readonly EquityPoint[], name: string, problems: string[]): void {
  for (let i = 1; i < series.length; i++) {
    const prev = series[i - 1];
    const cur = series[i];
    if (prev === undefined || cur === undefined) continue;
    if (cur.timeMs <= prev.timeMs)
      problems.push(`${name} times are not strictly ascending at index ${i}`);
  }
}

/** Drawdown at one equity point: the running peak up to it and the fall from that peak, in minor units. */
export interface EquityDrawdown {
  readonly timeMs: number;
  readonly equityMinor: bigint;
  readonly peakMinor: bigint; // running peak of the series so far
  readonly fallMinor: bigint; // peak minus equity, non-negative
}

/** Drawdown at every equity point of a run, measured from the running peak of its own series. Pure. */
export function equityDrawdowns(series: readonly EquityPoint[]): EquityDrawdown[] {
  const points: EquityDrawdown[] = [];
  let peak = series[0]?.equityMinor ?? 0n;
  for (const p of series) {
    if (p.equityMinor > peak) peak = p.equityMinor;
    points.push({
      timeMs: p.timeMs,
      equityMinor: p.equityMinor,
      peakMinor: peak,
      fallMinor: peak - p.equityMinor,
    });
  }
  return points;
}

/** Sample run for the backtest presets: six weekly points, three closed-trade wins and two losses. Figures are hand-computed in backtest-run-summary.test.tsx. */
export const SAMPLE_BACKTEST_RUN: BacktestRun = {
  runId: "run-2024-q1-001",
  parameters: { fast: 10, slow: 30, costBps: 5 },
  equity: [
    { timeMs: 1704067200000, equityMinor: 1000000n },
    { timeMs: 1704672000000, equityMinor: 1020000n },
    { timeMs: 1705276800000, equityMinor: 1005000n },
    { timeMs: 1705881600000, equityMinor: 1040000n },
    { timeMs: 1706486400000, equityMinor: 990000n },
    { timeMs: 1707091200000, equityMinor: 1060000n },
  ],
  trades: [
    { openMs: 1704067200000, closeMs: 1704672000000, netPnlMinor: 20000n },
    { openMs: 1704672000000, closeMs: 1705276800000, netPnlMinor: -15000n },
    { openMs: 1705276800000, closeMs: 1705881600000, netPnlMinor: 35000n },
    { openMs: 1705881600000, closeMs: 1706486400000, netPnlMinor: -50000n },
    { openMs: 1706486400000, closeMs: 1707091200000, netPnlMinor: 70000n },
  ],
  benchmark: [
    { timeMs: 1704067200000, equityMinor: 1000000n },
    { timeMs: 1704672000000, equityMinor: 1010000n },
    { timeMs: 1705276800000, equityMinor: 1000000n },
    { timeMs: 1705881600000, equityMinor: 1020000n },
    { timeMs: 1706486400000, equityMinor: 1000000n },
    { timeMs: 1707091200000, equityMinor: 1030000n },
  ],
  currency: "USD",
};
