/**
 * Trade analytics calculations for the trade analytics presets (research
 * finance/fin-analytics.md). Pure TypeScript, no React.
 *
 * Inputs are integer minor units per closed trade (decision D8), so every
 * total, average and bucket is exact bigint arithmetic. Equity is realized P&L
 * from zero: open trades are excluded, so the curve moves only on closes.
 * Ratios (win rate, profit factor) come from `metrics.ts`.
 */

import { expectancyMinor, maxDrawdownMinor, profitFactor, winRate } from "./metrics";
import { roundDiv } from "./pnl";

/** Floor division for a positive divisor: rounds toward negative infinity. */
export function floorDiv(num: bigint, den: bigint): bigint {
  if (den <= 0n) throw new Error("Denominator must be positive");
  const q = num / den;
  return num % den < 0n ? q - 1n : q;
}

export interface DrawdownPoint {
  readonly equityMinor: bigint;
  readonly peakMinor: bigint; // running peak, never below zero
  readonly fallMinor: bigint; // peak minus equity, non-negative
}

/** Equity, running peak and fall from the peak after each closed trade, starting at zero. */
export function drawdownPath(netPnlMinor: readonly number[]): DrawdownPoint[] {
  const points: DrawdownPoint[] = [{ equityMinor: 0n, peakMinor: 0n, fallMinor: 0n }];
  let equity = 0n;
  let peak = 0n;
  for (const p of netPnlMinor) {
    equity += BigInt(p);
    if (equity > peak) peak = equity;
    points.push({ equityMinor: equity, peakMinor: peak, fallMinor: peak - equity });
  }
  return points;
}

/** The point with the deepest fall (the latest one if several tie). Null only for an empty list. */
export function deepestDrawdown(points: readonly DrawdownPoint[]): DrawdownPoint | null {
  let worst: DrawdownPoint | null = null;
  for (const point of points) {
    if (worst === null || point.fallMinor >= worst.fallMinor) worst = point;
  }
  return worst;
}

/** The fall as basis points of the peak it fell from, or null when that peak is not above zero. */
export function drawdownPercentBps(point: DrawdownPoint): number | null {
  if (point.peakMinor <= 0n) return null;
  return Number(roundDiv(point.fallMinor * 10000n, point.peakMinor));
}

export interface PnlBucket {
  readonly startMinor: bigint; // inclusive
  readonly endMinor: bigint; // exclusive
  readonly count: number;
}

/**
 * Contiguous histogram buckets of closed-trade P&L, from the bucket holding the
 * smallest value to the bucket holding the largest. Empty buckets are kept so
 * the shape is not distorted. Bucket boundaries are multiples of the width.
 */
export function pnlBuckets(netPnlMinor: readonly number[], widthMinor: number): PnlBucket[] {
  if (!Number.isSafeInteger(widthMinor) || widthMinor <= 0) {
    throw new Error(`Bucket width must be a positive integer: ${widthMinor}`);
  }
  if (netPnlMinor.length === 0) return [];
  const width = BigInt(widthMinor);
  const values = netPnlMinor.map((p) => BigInt(p));
  const low =
    floorDiv(
      values.reduce((a, b) => (b < a ? b : a)),
      width,
    ) * width;
  const high =
    floorDiv(
      values.reduce((a, b) => (b > a ? b : a)),
      width,
    ) * width;
  const buckets: PnlBucket[] = [];
  for (let start = low; start <= high; start += width) {
    buckets.push({ startMinor: start, endMinor: start + width, count: 0 });
  }
  for (const v of values) {
    const index = Number((floorDiv(v, width) * width - low) / width);
    const bucket = buckets[index];
    if (bucket) buckets[index] = { ...bucket, count: bucket.count + 1 };
  }
  return buckets;
}

export interface TradeExcursion {
  readonly maeMinor: number; // adverse excursion, non-negative
  readonly mfeMinor: number; // favorable excursion, non-negative
  readonly netPnlMinor: number;
}

export interface ExcursionAverages {
  readonly count: number;
  readonly winners: number;
  readonly losers: number;
  readonly averageMaeMinor: bigint | null;
  readonly averageMfeMinor: bigint | null;
}

/** Averages of MAE and MFE over the closed trades, rounded half away from zero. Null with no trades. */
export function excursionAverages(trades: readonly TradeExcursion[]): ExcursionAverages {
  let mae = 0n;
  let mfe = 0n;
  let winners = 0;
  let losers = 0;
  for (const t of trades) {
    if (t.maeMinor < 0 || t.mfeMinor < 0) {
      throw new Error("MAE and MFE must be non-negative magnitudes");
    }
    mae += BigInt(t.maeMinor);
    mfe += BigInt(t.mfeMinor);
    if (t.netPnlMinor > 0) winners += 1;
    else if (t.netPnlMinor < 0) losers += 1;
  }
  const n = BigInt(trades.length);
  return {
    count: trades.length,
    winners,
    losers,
    averageMaeMinor: trades.length > 0 ? roundDiv(mae, n) : null,
    averageMfeMinor: trades.length > 0 ? roundDiv(mfe, n) : null,
  };
}

export interface HeatmapTrade {
  readonly weekday: number; // 0 = Sunday, as in instrument.ts
  readonly hour: number; // 0 to 23, in the time zone the caller states
  readonly netPnlMinor: number;
}

export interface CellTotal {
  readonly count: number;
  readonly netMinor: bigint;
}

/** Trade count and net P&L for each weekday (rows, 0 = Sunday) and hour (columns, 0 to 23). Pure. */
export function weekdayHourTotals(trades: readonly HeatmapTrade[]): CellTotal[][] {
  const grid: { count: number; netMinor: bigint }[][] = Array.from({ length: 7 }, () =>
    Array.from({ length: 24 }, () => ({ count: 0, netMinor: 0n })),
  );
  for (const t of trades) {
    if (!Number.isInteger(t.weekday) || t.weekday < 0 || t.weekday > 6) {
      throw new Error(`Weekday must be 0 (Sunday) to 6: ${t.weekday}`);
    }
    if (!Number.isInteger(t.hour) || t.hour < 0 || t.hour > 23) {
      throw new Error(`Hour must be 0 to 23: ${t.hour}`);
    }
    const cell = grid[t.weekday]?.[t.hour];
    if (!cell) continue;
    cell.count += 1;
    cell.netMinor += BigInt(t.netPnlMinor);
  }
  return grid;
}

export interface PnlSummary {
  readonly count: number;
  readonly winners: number;
  readonly losers: number;
  readonly netMinor: bigint;
  readonly winRate: number | null;
  readonly averageWinMinor: bigint | null;
  readonly averageLossMinor: bigint | null; // negative when present
  readonly expectancyMinor: bigint | null;
  readonly profitFactor: number | null;
  readonly maxDrawdownMinor: bigint;
}

/** Headline statistics of the closed trades, from the metrics library. Pure. */
export function pnlSummary(netPnlMinor: readonly number[]): PnlSummary {
  const pnl = netPnlMinor.map((p) => BigInt(p));
  let winSum = 0n;
  let lossSum = 0n;
  let winners = 0;
  let losers = 0;
  let net = 0n;
  for (const p of pnl) {
    net += p;
    if (p > 0n) {
      winSum += p;
      winners += 1;
    } else if (p < 0n) {
      lossSum += p;
      losers += 1;
    }
  }
  return {
    count: pnl.length,
    winners,
    losers,
    netMinor: net,
    winRate: winRate(pnl),
    averageWinMinor: winners > 0 ? roundDiv(winSum, BigInt(winners)) : null,
    averageLossMinor: losers > 0 ? -roundDiv(-lossSum, BigInt(losers)) : null,
    expectancyMinor: expectancyMinor(pnl),
    profitFactor: profitFactor(pnl),
    maxDrawdownMinor: maxDrawdownMinor(pnl),
  };
}
