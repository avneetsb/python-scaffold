// Data contracts for the renderer-backed chart batch (tranche 3). Pure functions, tested exactly.

import { boxStats, waterfallTotals } from "../kernels/chart-contracts";
import type { ChartPoint } from "../kernels/charts";
import type { PreparedChart } from "./chart-preset";

/** Box plot: one box from the five-number summary. The kernel reads value (median), low (min) and high (max). */
export function boxPlot(values: readonly number[], labels: readonly string[]): PreparedChart {
  if (values.length === 0) return { data: [], description: "Box plot with no data." };
  const s = boxStats(values);
  const data: ChartPoint[] = [
    { label: labels[0] ?? "All values", value: s.median, low: s.min, high: s.max },
  ];
  return {
    data,
    description: `Box plot of ${values.length} values: median ${s.median}, middle half ${s.q1} to ${s.q3}, range ${s.min} to ${s.max}.`,
  };
}

/** Waterfall: each step is a signed change; the description gives the net change and the largest step. */
export function waterfall(deltas: readonly number[], labels: readonly string[]): PreparedChart {
  if (deltas.length === 0) return { data: [], description: "Waterfall with no steps." };
  const t = waterfallTotals(deltas);
  const data: ChartPoint[] = deltas.map((value, i) => ({
    label: labels[i] ?? `Step ${i + 1}`,
    value,
  }));
  const where = labels[t.largestIndex] ?? `step ${t.largestIndex + 1}`;
  const largest = deltas[t.largestIndex] ?? 0;
  return {
    data,
    description: `Waterfall of ${deltas.length} steps: net change ${t.net}; largest step ${largest} at ${where}.`,
  };
}

export interface OhlcRow {
  open: number;
  high: number;
  low: number;
  close: number;
}

/**
 * OHLC / candlestick: rows are validated before drawing. A row is rejected unless high is at least
 * both open and close, and low is at most both. The description reports accepted and rejected counts.
 */
export function ohlcRows(
  rows: readonly OhlcRow[],
  labels: readonly string[],
): PreparedChart & { rejected: number } {
  const valid: { row: OhlcRow; label: string }[] = [];
  let rejected = 0;
  rows.forEach((row, i) => {
    const ok =
      [row.open, row.high, row.low, row.close].every((v) => Number.isFinite(v)) &&
      row.high >= Math.max(row.open, row.close) &&
      row.low <= Math.min(row.open, row.close);
    if (ok) valid.push({ row, label: labels[i] ?? `Period ${i + 1}` });
    else rejected += 1;
  });
  if (valid.length === 0) {
    return {
      data: [],
      description: `OHLC with no valid periods (${rejected} rejected).`,
      rejected,
    };
  }
  const data: ChartPoint[] = valid.map(({ row, label }) => ({
    label,
    value: row.open,
    value2: row.close,
    high: row.high,
    low: row.low,
  }));
  const first = valid[0]?.row.open ?? 0;
  const last = valid[valid.length - 1]?.row.close ?? 0;
  const top = valid.reduce((best, v) => (v.row.high > best.row.high ? v : best));
  return {
    data,
    rejected,
    description: `OHLC of ${valid.length} periods (${rejected} rejected): net move ${last - first} from first open to last close; highest high ${top.row.high} at ${top.label}.`,
  };
}

/** Scatter: x is the kernel's value, y is value2. The description gives both ranges. */
export function scatterPairs(
  pairs: readonly { x: number; y: number }[],
  labels: readonly string[],
): PreparedChart {
  const finite = pairs.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  if (finite.length === 0) return { data: [], description: "Scatter plot with no data." };
  const xs = finite.map((p) => p.x);
  const ys = finite.map((p) => p.y);
  const data: ChartPoint[] = finite.map((p, i) => ({
    label: labels[i] ?? `Point ${i + 1}`,
    value: p.x,
    value2: p.y,
  }));
  return {
    data,
    description: `Scatter plot of ${finite.length} points: x from ${Math.min(...xs)} to ${Math.max(...xs)}, y from ${Math.min(...ys)} to ${Math.max(...ys)}.`,
  };
}

/**
 * Proportional areas (treemap, sunburst): each item's share of the total absolute magnitude, as a
 * whole percentage. The largest item is named. Empty or all-zero input is reported, not divided.
 */
export function proportions(kind: string) {
  return (values: readonly number[], labels: readonly string[]): PreparedChart => {
    const magnitudes = values.map((v) => Math.abs(v));
    const total = magnitudes.reduce((sum, m) => sum + m, 0);
    if (values.length === 0 || total === 0)
      return { data: [], description: `${kind} with no data.` };
    let top = 0;
    magnitudes.forEach((m, i) => {
      if (m > (magnitudes[top] ?? 0)) top = i;
    });
    const share = Math.round(((magnitudes[top] ?? 0) / total) * 100);
    const where = labels[top] ?? `item ${top + 1}`;
    return {
      data: values.map((value, i) => ({ label: labels[i] ?? `Item ${i + 1}`, value })),
      description: `${kind} of ${values.length} items, total ${total}; largest is ${where} at ${share}%.`,
    };
  };
}

/** Heatmap cells: colour follows the value across its range; the description gives both ends. */
export function heatRange(values: readonly number[], labels: readonly string[]): PreparedChart {
  const finite = values.map((v, i) => ({ v, i })).filter((c) => Number.isFinite(c.v));
  if (finite.length === 0) return { data: [], description: "Heatmap with no data." };
  const lo = finite.reduce((a, b) => (b.v < a.v ? b : a));
  const hi = finite.reduce((a, b) => (b.v > a.v ? b : a));
  return {
    data: values.map((value, i) => ({ label: labels[i] ?? `Cell ${i + 1}`, value })),
    description: `Heatmap of ${finite.length} cells: lowest ${lo.v} at ${labels[lo.i] ?? `cell ${lo.i + 1}`}, highest ${hi.v} at ${labels[hi.i] ?? `cell ${hi.i + 1}`}.`,
  };
}

/** Bullet graph: one marker per measure (the kernel reads value as the marker position); range named. */
export function bulletMeasures(
  values: readonly number[],
  labels: readonly string[],
): PreparedChart {
  const finite = values.map((v, i) => ({ v, i })).filter((c) => Number.isFinite(c.v));
  if (finite.length === 0) return { data: [], description: "Bullet graph with no data." };
  const lo = Math.min(...finite.map((c) => c.v));
  const hi = Math.max(...finite.map((c) => c.v));
  const top = finite.reduce((a, b) => (b.v > a.v ? b : a));
  return {
    data: values.map((value, i) => ({ label: labels[i] ?? `Measure ${i + 1}`, value })),
    description: `Bullet graph of ${finite.length} measures from ${lo} to ${hi}; largest is ${top.v} at ${labels[top.i] ?? `measure ${top.i + 1}`}.`,
  };
}

/** Violin plot: a five-number summary (value = median, low = min, high = max), as the kernel reads it. */
export function violinSummary(values: readonly number[], labels: readonly string[]): PreparedChart {
  if (values.length === 0) return { data: [], description: "Violin plot with no data." };
  const s = boxStats(values);
  return {
    data: [{ label: labels[0] ?? "All values", value: s.median, low: s.min, high: s.max }],
    description: `Violin plot of ${values.length} values: median ${s.median}, range ${s.min} to ${s.max}.`,
  };
}

/** Depth chart: cumulative depth across levels; the description gives the final cumulative depth. */
export function depthCumulative(
  values: readonly number[],
  labels: readonly string[],
): PreparedChart {
  if (values.length === 0) return { data: [], description: "Depth chart with no data." };
  const t = waterfallTotals(values);
  return {
    data: values.map((value, i) => ({ label: labels[i] ?? `Level ${i + 1}`, value })),
    description: `Depth chart of ${values.length} levels: cumulative depth ${t.net} at the last level.`,
  };
}
