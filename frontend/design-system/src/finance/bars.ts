/**
 * OHLCV bar model and timeframe aggregation (1 minute to 1 day).
 *
 * Pure TypeScript, no React. Prices are integer minor units (bigint), volume
 * is an integer quantity (bigint), so every bar value is exact. Buckets are
 * aligned to UTC epoch multiples of the timeframe. Buckets with no trades are
 * not invented: they are returned in `gaps` so the caller decides how to show
 * them (decision: gaps are reported, never silently filled).
 */

export interface Tick {
  readonly timeMs: number; // epoch milliseconds, integer
  readonly priceMinor: bigint;
  readonly quantity: bigint; // > 0
}

export interface Bar {
  readonly bucketStartMs: number;
  readonly open: bigint;
  readonly high: bigint;
  readonly low: bigint;
  readonly close: bigint;
  readonly volume: bigint;
  readonly trades: number;
}

export interface Aggregation {
  readonly bars: readonly Bar[];
  readonly gaps: readonly number[]; // bucket starts inside the range with no trades
}

/** Standard timeframes in milliseconds. */
export const TIMEFRAME_MS = {
  "1m": 60_000,
  "5m": 300_000,
  "15m": 900_000,
  "1h": 3_600_000,
  "1d": 86_400_000,
} as const;

export type Timeframe = keyof typeof TIMEFRAME_MS;

/** Start of the UTC bucket containing `timeMs`, for a bucket of `timeframeMs`. Pure. */
export function bucketStart(timeMs: number, timeframeMs: number): number {
  if (!Number.isSafeInteger(timeMs) || timeframeMs <= 0)
    throw new Error("Invalid time or timeframe");
  return Math.floor(timeMs / timeframeMs) * timeframeMs;
}

/**
 * Aggregate ticks into bars of one timeframe. Ticks may arrive unsorted; they
 * are ordered by time. Bars are returned in time order. Gaps are the bucket
 * starts between the first and last bar that have no trades.
 */
export function aggregate(ticks: readonly Tick[], timeframeMs: number): Aggregation {
  const sorted = [...ticks].sort((a, b) => a.timeMs - b.timeMs);
  const byBucket = new Map<
    number,
    { open: bigint; high: bigint; low: bigint; close: bigint; volume: bigint; trades: number }
  >();
  for (const t of sorted) {
    if (t.quantity <= 0n) throw new Error(`Tick quantity must be positive at ${t.timeMs}`);
    const b = bucketStart(t.timeMs, timeframeMs);
    const cur = byBucket.get(b);
    if (!cur) {
      byBucket.set(b, {
        open: t.priceMinor,
        high: t.priceMinor,
        low: t.priceMinor,
        close: t.priceMinor,
        volume: t.quantity,
        trades: 1,
      });
    } else {
      cur.high = t.priceMinor > cur.high ? t.priceMinor : cur.high;
      cur.low = t.priceMinor < cur.low ? t.priceMinor : cur.low;
      cur.close = t.priceMinor;
      cur.volume += t.quantity;
      cur.trades += 1;
    }
  }
  const starts = [...byBucket.keys()].sort((a, b) => a - b);
  const bars: Bar[] = starts.map((s) => {
    const v = byBucket.get(s);
    if (!v) throw new Error("bucket missing");
    return { bucketStartMs: s, ...v };
  });
  const gaps: number[] = [];
  for (let i = 1; i < starts.length; i++) {
    const prev = starts[i - 1];
    const next = starts[i];
    if (prev === undefined || next === undefined) continue;
    for (let s = prev + timeframeMs; s < next; s += timeframeMs) gaps.push(s);
  }
  return { bars, gaps };
}

/** Typical price (high + low + close) / 3, in minor units, rounded half away from zero. Pure. */
export function typicalPrice(bar: Bar): bigint {
  const total = bar.high + bar.low + bar.close;
  const abs = total < 0n ? -total : total;
  const q = (abs + 1n) / 3n;
  return total < 0n ? -q : q;
}
