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
