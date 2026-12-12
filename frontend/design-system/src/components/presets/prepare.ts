// Data contracts for the first chart preset batch. Each `prepare` turns raw inputs into kernel
// points plus an accessible description that carries the real figures. Pure, so it is unit-tested
// directly (see presets.test.tsx).

import {
  describeSeries,
  funnelRates,
  gaugePercent,
  histogramBins,
  summarize,
} from "../kernels/chart-contracts";
import type { ChartPoint } from "../kernels/charts";
import type { PreparedChart } from "./chart-preset";
import type { PreparedSeries, SeriesInput } from "./multi-series";

function pointsFrom(
  values: readonly number[],
  labels: readonly string[],
  fallback: string,
): ChartPoint[] {
  return values.map((value, i) => ({ label: labels[i] ?? `${fallback} ${i + 1}`, value }));
}

/** Labelled categories: one point per value, described with count, total, and the largest. */
export function categorical(kind: string) {
  return (values: readonly number[], labels: readonly string[]): PreparedChart => ({
    data: pointsFrom(values, labels, "Item"),
    description: describeSeries(kind, values, labels),
  });
}

/** Shares of a whole (pie, donut): the largest slice is named with its percentage of the total. */
export function shares(kind: string) {
  return (values: readonly number[], labels: readonly string[]): PreparedChart => {
    const s = summarize(values);
    if (s.count === 0) return { data: [], description: `${kind} with no data.` };
    const pct = s.total > 0 ? Math.round((s.max / s.total) * 100) : 0;
    const where = labels[s.maxIndex] ?? `slice ${s.maxIndex + 1}`;
    return {
      data: pointsFrom(values, labels, "Slice"),
      description: `${kind} of ${s.count} slices, total ${s.total}; largest is ${where} at ${pct}%.`,
    };
  };
}

/** Histogram: values are binned into five equal-width bins; the fullest bin is named. */
export function histogram(values: readonly number[]): PreparedChart {
  const s = summarize(values);
  if (s.count === 0) return { data: [], description: "Histogram with no data." };
  const counts = histogramBins(values, 5);
  const data = counts.map((value, i) => ({ label: `Bin ${i + 1}`, value }));
  const fullest = Math.max(...counts);
  return {
    data,
    description: `Histogram of ${s.count} values in 5 bins; the fullest bin holds ${fullest}.`,
  };
}

/** Gauge: the first value is a reading, expressed as a percentage of the 0 to 100 range. */
export function gauge(values: readonly number[]): PreparedChart {
  const reading = values[0];
  if (reading === undefined || !Number.isFinite(reading)) {
    return { data: [], description: "Gauge with no reading." };
  }
  const pct = gaugePercent(reading, 0, 100);
  return {
    data: [{ label: "Reading", value: pct }],
    description: `Gauge reading ${pct}% of the 0 to 100 range.`,
  };
}

/** Funnel: each stage is named with its share of the first stage and of the stage before it. */
export function funnel(values: readonly number[], labels: readonly string[]): PreparedChart {
  if (values.length === 0) return { data: [], description: "Funnel with no stages." };
  const rates = funnelRates(values);
  const parts = values.map((_, i) => {
    const name = labels[i] ?? `Stage ${i + 1}`;
    return `${name} ${rates.ofFirst[i] ?? 0}% of first, ${rates.ofPrevious[i] ?? 0}% of previous`;
  });
  return {
    data: pointsFrom(values, labels, "Stage"),
    description: `Funnel of ${values.length} stages: ${parts.join("; ")}.`,
  };
}

/** Trend: first value, last value, and the change between them (sparklines). */
export function trend(kind: string) {
  return (values: readonly number[], labels: readonly string[]): PreparedChart => {
    if (values.length === 0) return { data: [], description: `${kind} with no data.` };
    const first = values[0] ?? 0;
    const last = values[values.length - 1] ?? 0;
    const change = last - first;
    const sign = change > 0 ? "+" : "";
    return {
      data: pointsFrom(values, labels, "Point"),
      description: `${kind} of ${values.length} values: first ${first}, last ${last}, change ${sign}${change}.`,
    };
  };
}

/** Each series drawn separately (multi-line): the series with the largest total is named. */
export function multiSeries(kind: string) {
  return (series: readonly SeriesInput[], labels: readonly string[]): PreparedSeries => {
    const nonEmpty = series.filter((s) => s.values.length > 0);
    if (nonEmpty.length === 0) return { series: [], description: `${kind} with no data.` };
    const totals = nonEmpty.map((s) => ({ name: s.name, total: summarize(s.values).total }));
    const top = totals.reduce((best, t) => (t.total > best.total ? t : best));
    const points = Math.max(...nonEmpty.map((s) => s.values.length));
    return {
      series: nonEmpty.map((s) => ({
        name: s.name,
        data: s.values.map((value, i) => ({ label: labels[i] ?? `Point ${i + 1}`, value })),
      })),
      description: `${kind} of ${nonEmpty.length} series over up to ${points} points; largest total is ${top.name} at ${top.total}.`,
    };
  };
}

/** Stacked series: the combined total at each point is computed, and the largest combined point is named. */
export function stacked(kind: string) {
  return (series: readonly SeriesInput[], labels: readonly string[]): PreparedSeries => {
    const nonEmpty = series.filter((s) => s.values.length > 0);
    if (nonEmpty.length === 0) return { series: [], description: `${kind} with no data.` };
    const points = Math.max(...nonEmpty.map((s) => s.values.length));
    const combined = Array.from({ length: points }, (_, i) =>
      nonEmpty.reduce((sum, s) => sum + (s.values[i] ?? 0), 0),
    );
    const summary = summarize(combined);
    const where = labels[summary.maxIndex] ?? `point ${summary.maxIndex + 1}`;
    return {
      series: nonEmpty.map((s) => ({
        name: s.name,
        data: s.values.map((value, i) => ({ label: labels[i] ?? `Point ${i + 1}`, value })),
      })),
      description: `${kind} of ${nonEmpty.length} series over ${points} points; largest combined total is ${summary.max} at ${where}.`,
    };
  };
}
