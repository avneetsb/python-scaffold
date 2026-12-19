// Pure data contracts for the catalog charts (ADR-0014, tranche 3). Each function is deterministic
// and has exact-output tests, so a chart's rendered figures depend on its input, not on fixed sample
// data. No React here; the Chart kernel draws what these functions produce.

export interface SeriesSummary {
  count: number;
  total: number;
  min: number;
  max: number;
  mean: number;
  maxIndex: number;
}

/** Summary figures for a list of values. Empty input yields zeros and maxIndex -1. */
export function summarize(values: readonly number[]): SeriesSummary {
  const finite = values.filter((v) => Number.isFinite(v));
  if (finite.length === 0) {
    return { count: 0, total: 0, min: 0, max: 0, mean: 0, maxIndex: -1 };
  }
  const total = finite.reduce((sum, v) => sum + v, 0);
  let maxIndex = 0;
  let max = finite[0] ?? 0;
  finite.forEach((v, i) => {
    if (v > max) {
      max = v;
      maxIndex = i;
    }
  });
  return {
    count: finite.length,
    total,
    min: Math.min(...finite),
    max,
    mean: total / finite.length,
    maxIndex,
  };
}

/** Accessible description with the real figures: count, total, and the largest value's position. */
export function describeSeries(
  kind: string,
  values: readonly number[],
  labels?: readonly string[],
): string {
  const s = summarize(values);
  if (s.count === 0) return `${kind} with no data.`;
  const where = labels?.[s.maxIndex] ?? `position ${s.maxIndex + 1}`;
  return `${kind} of ${s.count} values: total ${s.total}, largest ${s.max} at ${where}.`;
}

/**
 * Histogram binning: counts of values in `bins` equal-width bins across [min, max]. The top edge
 * belongs to the last bin. Non-finite values are ignored.
 */
export function histogramBins(values: readonly number[], bins: number): number[] {
  const finite = values.filter((v) => Number.isFinite(v));
  const count = Math.max(1, Math.floor(bins));
  const counts = new Array<number>(count).fill(0);
  if (finite.length === 0) return counts;
  const min = Math.min(...finite);
  const max = Math.max(...finite);
  if (min === max) {
    counts[0] = finite.length;
    return counts;
  }
  const width = (max - min) / count;
  for (const v of finite) {
    const index = Math.min(count - 1, Math.floor((v - min) / width));
    counts[index] = (counts[index] ?? 0) + 1;
  }
  return counts;
}

/**
 * Funnel conversion: each stage's share of the first stage, and of the stage before it, as percentages
 * rounded to one decimal place. A zero first stage yields zeros, not NaN.
 */
export function funnelRates(stages: readonly number[]): {
  ofFirst: number[];
  ofPrevious: number[];
} {
  const first = stages[0] ?? 0;
  const ofFirst = stages.map((v) => (first > 0 ? round1((v / first) * 100) : 0));
  const ofPrevious = stages.map((v, i) => {
    if (i === 0) return 100;
    const prev = stages[i - 1] ?? 0;
    return prev > 0 ? round1((v / prev) * 100) : 0;
  });
  return { ofFirst, ofPrevious };
}

/** A gauge reading clamped to [min, max] and expressed as a percentage of that range. */
export function gaugePercent(value: number, min: number, max: number): number {
  if (!Number.isFinite(value) || max <= min) return 0;
  const clamped = Math.min(max, Math.max(min, value));
  return round1(((clamped - min) / (max - min)) * 100);
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/** Linear-interpolation quantile (the common "type 7" definition) of an ascending list. */
export function quantile(sorted: readonly number[], q: number): number {
  const n = sorted.length;
  if (n === 0) return 0;
  if (n === 1) return sorted[0] ?? 0;
  const pos = (n - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  const a = sorted[lo] ?? 0;
  const b = sorted[hi] ?? 0;
  return a + (b - a) * (pos - lo);
}

export interface BoxStats {
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
}

/** Five-number summary of the finite values. Empty input yields zeros. */
export function boxStats(values: readonly number[]): BoxStats {
  const sorted = values.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
  if (sorted.length === 0) return { min: 0, q1: 0, median: 0, q3: 0, max: 0 };
  return {
    min: sorted[0] ?? 0,
    q1: quantile(sorted, 0.25),
    median: quantile(sorted, 0.5),
    q3: quantile(sorted, 0.75),
    max: sorted[sorted.length - 1] ?? 0,
  };
}

/** Waterfall: running totals after each step, the net change, and the largest step by magnitude. */
export function waterfallTotals(deltas: readonly number[]): {
  running: number[];
  net: number;
  largestIndex: number;
} {
  let total = 0;
  let largestIndex = -1;
  let largest = 0;
  const running = deltas.map((d, i) => {
    total += d;
    if (Math.abs(d) > largest) {
      largest = Math.abs(d);
      largestIndex = i;
    }
    return total;
  });
  return { running, net: total, largestIndex };
}
