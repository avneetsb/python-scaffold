/**
 * Figures shared by the backtest presets: signed money and percent text, the change between two equity values, the
 * benchmark time-base check and the ISO day of a time. Pure, no React. Amounts stay exact bigint minor units until
 * Intl formats them for display (decision D8).
 */

import type { BacktestRun } from "../../finance/backtest";
import { money } from "../../finance/money";
import { roundDiv } from "../../finance/pnl";
import { formatBpsAsPercent, formatMoney } from "../kernels/number-format";

/** A money amount with an explicit sign for gains: "+$600.00", "-$500.00", "$0.00". */
export function signedMoneyText(minor: bigint, currency: string): string {
  const text = formatMoney(money(minor, currency));
  return minor > 0n ? `+${text}` : text;
}

/** A basis-point rate with an explicit sign for gains: "+6%", "-4.81%", "0%". */
export function signedPercentText(bps: number): string {
  const text = formatBpsAsPercent(bps);
  return bps > 0 ? `+${text}` : text;
}

/**
 * Change from a start equity to an end equity as "+$600.00 (+6%)": exact in minor units, and the percent is the change
 * in basis points of the start, rounded half away from zero. "n/a" when the start is not positive.
 */
export function equityChangeText(startMinor: bigint, endMinor: bigint, currency: string): string {
  if (startMinor <= 0n) return "n/a";
  const change = endMinor - startMinor;
  const bps = Number(roundDiv(change * 10000n, startMinor));
  return `${signedMoneyText(change, currency)} (${signedPercentText(bps)})`;
}

/**
 * True when the benchmark is empty or sits on the strategy's time base: the same times in the same order. The schema
 * states the benchmark shares the equity time base, and a comparison on different times would mislead.
 */
export function benchmarkAligned(run: BacktestRun): boolean {
  if (run.benchmark.length === 0) return true;
  return (
    run.benchmark.length === run.equity.length &&
    run.benchmark.every((point, i) => point.timeMs === run.equity[i]?.timeMs)
  );
}

/** The ISO calendar day of a time in epoch milliseconds, for example "2024-01-01". */
export function isoDay(timeMs: number): string {
  return new Date(timeMs).toISOString().slice(0, 10);
}
