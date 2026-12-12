/**
 * Performance metrics library (fin-pnl research definitions).
 *
 * Pure TypeScript, no React. Money totals (expectancy, drawdown, MAE/MFE) are
 * exact bigint minor units; ratios (Sharpe, Sortino, profit factor, win rate)
 * are plain numbers, which is allowed because they are not money totals.
 * Sharpe uses the sample standard deviation; Sortino uses downside deviation
 * over all observations with the target return; both take an explicit risk-free
 * rate and default to zero. Annualisation is a parameter, not a constant.
 */

import { roundDiv } from "./pnl";

/** Fraction of closed trades with positive net P&L. Null when there are no trades. */
export function winRate(netPnlMinor: readonly bigint[]): number | null {
  if (netPnlMinor.length === 0) return null;
  const wins = netPnlMinor.filter((p) => p > 0n).length;
  return wins / netPnlMinor.length;
}

/** Average net P&L per trade, in minor units, rounded half away from zero. Null with no trades. */
export function expectancyMinor(netPnlMinor: readonly bigint[]): bigint | null {
  if (netPnlMinor.length === 0) return null;
  const total = netPnlMinor.reduce((a, b) => a + b, 0n);
  return total < 0n
    ? -roundDiv(-total, BigInt(netPnlMinor.length))
    : roundDiv(total, BigInt(netPnlMinor.length));
}

/** Gross profit divided by absolute gross loss. Null when there are no losing trades. */
export function profitFactor(netPnlMinor: readonly bigint[]): number | null {
  let gp = 0n;
  let gl = 0n;
  for (const p of netPnlMinor) {
    if (p > 0n) gp += p;
    else if (p < 0n) gl -= p;
  }
  if (gl === 0n) return null;
  return Number(gp) / Number(gl);
}

/**
 * Maximum drawdown of a cumulative equity curve starting at zero: the largest
 * fall from a running peak, in minor units (a non-negative number). Pure.
 */
export function maxDrawdownMinor(netPnlMinor: readonly bigint[]): bigint {
  let equity = 0n;
  let peak = 0n;
  let worst = 0n;
  for (const p of netPnlMinor) {
    equity += p;
    if (equity > peak) peak = equity;
    const fall = peak - equity;
    if (fall > worst) worst = fall;
  }
  return worst;
}

function mean(xs: readonly number[]): number {
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

/** Sharpe ratio: (mean return - risk-free) / sample standard deviation of returns. Null if undefined. */
export function sharpe(returns: readonly number[], riskFree = 0): number | null {
  if (returns.length < 2) return null;
  const excess = returns.map((r) => r - riskFree);
  const m = mean(excess);
  const variance = excess.reduce((a, r) => a + (r - m) ** 2, 0) / (excess.length - 1);
  const sd = Math.sqrt(variance);
  if (sd === 0) return null;
  return m / sd;
}

/**
 * Sortino ratio: (mean return - target) / downside deviation, where downside
 * deviation is sqrt(mean(min(0, r - target)^2)) over all observations. Null if undefined.
 */
export function sortino(returns: readonly number[], target = 0): number | null {
  if (returns.length === 0) return null;
  const m = mean(returns) - target;
  const downside = Math.sqrt(
    returns.reduce((a, r) => {
      const d = Math.min(0, r - target);
      return a + d * d;
    }, 0) / returns.length,
  );
  if (downside === 0) return null;
  return m / downside;
}

export interface Excursion {
  readonly mae: bigint; // adverse excursion, non-negative, minor units
  readonly mfe: bigint; // favourable excursion, non-negative, minor units
}

/**
 * MAE and MFE over the open interval of one trade, from the entry price and the
 * price path while the trade was open. Long: MAE = entry - lowest, MFE = highest
 * - entry. Short: the reverse. Both are non-negative magnitudes. Pure.
 */
export function excursions(
  entryMinor: bigint,
  pathMinor: readonly bigint[],
  side: "long" | "short",
): Excursion {
  if (pathMinor.length === 0) return { mae: 0n, mfe: 0n };
  let lowest = pathMinor[0] ?? entryMinor;
  let highest = lowest;
  for (const p of pathMinor) {
    if (p < lowest) lowest = p;
    if (p > highest) highest = p;
  }
  const downMove = entryMinor - lowest;
  const upMove = highest - entryMinor;
  const adverse = side === "long" ? downMove : upMove;
  const favourable = side === "long" ? upMove : downMove;
  return {
    mae: adverse > 0n ? adverse : 0n,
    mfe: favourable > 0n ? favourable : 0n,
  };
}
