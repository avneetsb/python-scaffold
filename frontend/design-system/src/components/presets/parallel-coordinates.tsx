import { ChartFrame, type ChartStateProps } from "../chart-frame";
import { type DsSurfaceProps } from "../surface";

/** One row: a value on each named axis, in axis order. */
export interface ParallelRow {
  label: string;
  values: readonly number[];
}

export interface ParallelCoordinatesProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  axes?: readonly string[];
  rows?: readonly ParallelRow[];
  title?: string;
}

export interface ParallelSummary {
  rowCount: number;
  axisCount: number;
  /** Axis with the highest mean across the valid rows. */
  highestMeanAxis: { axis: string; mean: number } | null;
}

/**
 * Pure parallel-coordinates contract: keeps rows that have a finite value for every axis, then reports
 * the row and axis counts and the axis whose mean value is highest.
 */
export function parallelSummary(
  axes: readonly string[],
  rows: readonly ParallelRow[],
): ParallelSummary {
  const valid = rows.filter(
    (r) => r.values.length >= axes.length && axes.every((_, i) => Number.isFinite(r.values[i])),
  );
  if (valid.length === 0 || axes.length === 0) {
    return { rowCount: 0, axisCount: axes.length, highestMeanAxis: null };
  }
  const means = axes.map((axis, i) => ({
    axis,
    mean: valid.reduce((sum, r) => sum + (r.values[i] ?? 0), 0) / valid.length,
  }));
  const highest = means.reduce((best, m) => (m.mean > best.mean ? m : best));
  return { rowCount: valid.length, axisCount: axes.length, highestMeanAxis: highest };
}

/**
 * Parallel coordinates: one polyline per row across the axes, scaled per axis. The accessible description
 * is computed from the same summary the drawing uses.
 */
export function ParallelCoordinates({
  axes = [],
  rows = [],
  title,
  loading,
  error,
  ...surface
}: ParallelCoordinatesProps) {
  const summary = parallelSummary(axes, rows);
  const label = title ?? "Parallel coordinates";
  if (summary.rowCount === 0 || !summary.highestMeanAxis) {
    return (
      <ChartFrame
        component="parallel-coordinates"
        label={label}
        empty
        loading={loading}
        error={error}
        {...surface}
      />
    );
  }
  const valid = rows.filter(
    (r) => r.values.length >= axes.length && axes.every((_, i) => Number.isFinite(r.values[i])),
  );
  const width = 320;
  const height = 180;
  const pad = 20;
  const xAt = (i: number) => pad + (i / Math.max(axes.length - 1, 1)) * (width - 2 * pad);
  const scaleFor = (i: number) => {
    const col = valid.map((r) => r.values[i] ?? 0);
    const lo = Math.min(...col);
    const hi = Math.max(...col);
    return (v: number) => height - pad - ((v - lo) / (hi - lo || 1)) * (height - 2 * pad);
  };
  const scales = axes.map((_, i) => scaleFor(i));
  const description = `Parallel coordinates of ${summary.rowCount} rows across ${summary.axisCount} axes; highest mean is ${summary.highestMeanAxis.axis} at ${summary.highestMeanAxis.mean.toFixed(2)}.`;
  return (
    <ChartFrame
      component="parallel-coordinates"
      label={label}
      empty={false}
      loading={loading}
      error={error}
      {...surface}
    >
      <svg
        role="img"
        aria-label={description}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
      >
        {valid.map((r, ri) => (
          <polyline
            key={ri}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            opacity={0.6}
            points={axes.map((_, i) => `${xAt(i)},${scales[i]?.(r.values[i] ?? 0) ?? 0}`).join(" ")}
          >
            <title>{r.label}</title>
          </polyline>
        ))}
      </svg>
    </ChartFrame>
  );
}
