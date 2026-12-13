/**
 * Technical indicators for the live charts: SMA, EMA, Bollinger bands, VWAP, RSI (Wilder) and MACD.
 *
 * Pure TypeScript, no React. Inputs are prices in minor units and volumes as counts. Outputs are display values
 * (plain numbers), not money totals: an average or a ratio is not an amount owed, so it is not kept as bigint
 * (the same rule as finance/metrics). Each series has one entry per input; entries before the first full window
 * are null. Research record: docs/research/indicator-overlays.md and docs/research/rsi-pane.md.
 */

export type Series = (number | null)[];

function assertPeriod(period: number): void {
  if (!Number.isInteger(period) || period < 1)
    throw new Error(`Period must be a positive integer: ${period}`);
}

/** Simple moving average: the unweighted mean of the last `period` values. Pure. */
export function sma(values: readonly number[], period: number): Series {
  assertPeriod(period);
  return values.map((_, i) => {
    if (i < period - 1) return null;
    const window = values.slice(i - period + 1, i + 1);
    return window.reduce((a, b) => a + b, 0) / period;
  });
}

/**
 * Exponential moving average with smoothing factor 2 / (period + 1). It is seeded with the simple average of the
 * first `period` values, so the first value is at index period - 1. Pure.
 */
export function ema(values: readonly number[], period: number): Series {
  assertPeriod(period);
  const alpha = 2 / (period + 1);
  const out: Series = values.map(() => null);
  if (values.length < period) return out;
  let prev = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
  out[period - 1] = prev;
  for (let i = period; i < values.length; i++) {
    prev = alpha * (values[i] ?? 0) + (1 - alpha) * prev;
    out[i] = prev;
  }
  return out;
}

export interface Bands {
  readonly middle: Series;
  readonly upper: Series;
  readonly lower: Series;
}

/**
 * Bollinger bands: the simple moving average, plus and minus `k` population standard deviations of the same window.
 * The population form divides by `period`. Pure.
 */
export function bollinger(values: readonly number[], period: number, k = 2): Bands {
  const middle = sma(values, period);
  const upper: Series = [];
  const lower: Series = [];
  values.forEach((_, i) => {
    const mid = middle[i];
    if (mid === null || mid === undefined) {
      upper.push(null);
      lower.push(null);
      return;
    }
    const window = values.slice(i - period + 1, i + 1);
    const variance = window.reduce((a, v) => a + (v - mid) ** 2, 0) / period;
    const spread = k * Math.sqrt(variance);
    upper.push(mid + spread);
    lower.push(mid - spread);
  });
  return { middle, upper, lower };
}

/**
 * Volume-weighted average price from the start of the series: the sum of price times volume over the sum of volume.
 * Null while the cumulative volume is zero. Pure.
 */
export function vwap(prices: readonly number[], volumes: readonly number[]): Series {
  if (prices.length !== volumes.length)
    throw new Error("Prices and volumes must have the same length");
  let pv = 0;
  let v = 0;
  return prices.map((p, i) => {
    const q = volumes[i] ?? 0;
    pv += p * q;
    v += q;
    return v === 0 ? null : pv / v;
  });
}

/**
 * Relative strength index with Wilder smoothing. The first average is the simple mean of the first `period` gains
 * and losses, and each later average is (previous * (period - 1) + current) / period. A zero average loss gives 100;
 * with no movement at all the index is 50, the value at equal average gain and loss. The first value is at index
 * `period`. Pure.
 */
export function rsi(values: readonly number[], period = 14): Series {
  assertPeriod(period);
  const out: Series = values.map(() => null);
  if (values.length <= period) return out;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i++) {
    const change = (values[i] ?? 0) - (values[i - 1] ?? 0);
    if (change > 0) gain += change;
    else loss -= change;
  }
  gain /= period;
  loss /= period;
  out[period] = rsiValue(gain, loss);
  for (let i = period + 1; i < values.length; i++) {
    const change = (values[i] ?? 0) - (values[i - 1] ?? 0);
    gain = (gain * (period - 1) + Math.max(change, 0)) / period;
    loss = (loss * (period - 1) + Math.max(-change, 0)) / period;
    out[i] = rsiValue(gain, loss);
  }
  return out;
}

function rsiValue(gain: number, loss: number): number {
  if (loss === 0) return gain === 0 ? 50 : 100;
  return 100 - 100 / (1 + gain / loss);
}

export interface Macd {
  readonly macd: Series;
  readonly signal: Series;
  readonly histogram: Series;
}

/**
 * MACD: the fast EMA minus the slow EMA, the signal line as an EMA of the MACD values, and the histogram as the
 * MACD minus the signal. The signal starts once `signalPeriod` MACD values exist. Pure.
 */
export function macd(values: readonly number[], fast = 12, slow = 26, signalPeriod = 9): Macd {
  const fastEma = ema(values, fast);
  const slowEma = ema(values, slow);
  const line: Series = values.map((_, i) => {
    const f = fastEma[i];
    const s = slowEma[i];
    return f === null || f === undefined || s === null || s === undefined ? null : f - s;
  });
  const first = line.findIndex((v) => v !== null);
  const signal: Series = line.map(() => null);
  if (first >= 0) {
    const compact = line.slice(first).map((v) => v ?? 0);
    ema(compact, signalPeriod).forEach((v, j) => {
      signal[first + j] = v;
    });
  }
  const histogram: Series = line.map((m, i) => {
    const s = signal[i];
    return m === null || s === null || s === undefined ? null : m - s;
  });
  return { macd: line, signal, histogram };
}
