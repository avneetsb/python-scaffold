import { ChartFrame, type ChartStateProps } from "../chart-frame";
import { fixed2, niceAxis, PLOT, PlotSvg, seriesPath, ValueGrid, type Axis } from "../chart-plot";
import { crisp, scale } from "../kernels/chart-geometry";
import type { DsSurfaceProps } from "../surface";

/**
 * Each value as a percent of the value at `baseIndex`, so the base is 100. Null where a value is missing, or where the
 * base is missing or zero (no scale to rebase on). Pure.
 */
export function rebase(values: readonly (number | null)[], baseIndex: number): (number | null)[] {
  const base = values[baseIndex];
  if (base === null || base === undefined || base === 0) return values.map(() => null);
  return values.map((v) => (v === null || v === undefined ? null : (v * 100) / base));
}

/** The last defined value of a rebased series, or null when none is defined. Pure. */
export function endValue(rebased: readonly (number | null)[]): number | null {
  for (let i = rebased.length - 1; i >= 0; i--) {
    const v = rebased[i];
    if (v !== null && v !== undefined) return v;
  }
  return null;
}

/** One instrument's closes on the shared date grid, one per label, with null for a gap. */
export interface ComparedSeries {
  readonly name: string;
  readonly closes: readonly (number | null)[];
}

/** Description with the exact figures: the base label and each series' ending rebased value. Pure. */
export function describeRebase(
  labels: readonly string[],
  baseIndex: number,
  series: readonly ComparedSeries[],
): string {
  if (series.length === 0 || labels.length === 0) return "No series to compare.";
  const ends = series.map((s) => {
    const end = endValue(rebase(s.closes, baseIndex));
    return `${s.name} ends at ${end === null ? "no value" : fixed2(end)}`;
  });
  return `Rebased to 100 at ${labels[baseIndex] ?? String(baseIndex)} over ${labels.length} bars: ${ends.join("; ")}.`;
}

/** Colors and dash patterns for up to four series; the dash keeps series apart without color alone. */
const SERIES_STYLE: readonly { stroke: string; dash: string }[] = [
  { stroke: "var(--ds-color-chart-1)", dash: "" },
  { stroke: "var(--ds-color-chart-2)", dash: "6 3" },
  { stroke: "var(--ds-color-chart-3)", dash: "2 2" },
  { stroke: "var(--ds-color-chart-4)", dash: "8 3 2 3" },
];

const DEFAULT_LABELS: readonly string[] = ["Jan", "Feb", "Mar", "Apr", "May"];
const DEFAULT_SERIES: readonly ComparedSeries[] = [
  { name: "Fund A", closes: [5000, 5200, 4800, 5400, 5600] },
  { name: "Index", closes: [4000, 4100, 4200, 4100, 4300] },
  { name: "Fund B", closes: [2500, 2400, null, 2300, 2450] },
];

export interface RebasedInstrumentComparisonProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  /** Date labels shared by every series, oldest first. */
  labels?: readonly string[];
  series?: readonly ComparedSeries[];
  /** Index of the bar that is set to 100. Defaults to the first bar. */
  baseIndex?: number;
  title?: string;
}

/**
 * RebasedInstrumentComparison: several instruments on one shared date grid, each rebased to 100 at a chosen bar
 * (research fin-compare.md: ApexStock, Linn, OpenAlgo). Every series keeps its own name, line dash and ending value
 * in the legend, and the 100 base line is drawn, so the comparison does not depend on color. A gap stays a gap.
 */
export function RebasedInstrumentComparison({
  labels = DEFAULT_LABELS,
  series = DEFAULT_SERIES,
  baseIndex = 0,
  title = "Rebased instrument comparison",
  loading,
  error,
  ...surface
}: RebasedInstrumentComparisonProps) {
  const aligned = series.map((s) => {
    const rebased = rebase(s.closes, baseIndex);
    return labels.map((_, i) => rebased[i] ?? null);
  });
  const defined = aligned.flat().filter((v): v is number => v !== null);
  const empty = defined.length === 0;
  const axis: Axis = empty
    ? niceAxis(0, 1)
    : niceAxis(Math.min(...defined, 100), Math.max(...defined, 100));
  const base = scale(axis.y, 100);
  const first = labels[0] ?? "";
  const last = labels[labels.length - 1] ?? "";
  return (
    <ChartFrame
      component="rebased-instrument-comparison"
      label={title}
      empty={empty}
      emptyMessage="No instrument has a value on the base bar."
      loading={loading}
      error={error}
      {...surface}
    >
      <PlotSvg description={describeRebase(labels, baseIndex, series)}>
        <ValueGrid axis={axis} format={(v) => String(v)} />
        <line
          x1={PLOT.left}
          x2={PLOT.width - PLOT.right}
          y1={crisp(base)}
          y2={crisp(base)}
          style={{ stroke: "var(--ds-text-muted)", strokeWidth: 1, strokeDasharray: "1 3" }}
        />
        {aligned.map((values, k) => {
          const style = SERIES_STYLE[k % SERIES_STYLE.length] ?? { stroke: "", dash: "" };
          return (
            <path
              key={series[k]?.name ?? k}
              data-series={series[k]?.name ?? String(k)}
              d={seriesPath(values, labels.length, axis.y)}
              style={{
                fill: "none",
                stroke: style.stroke,
                strokeWidth: 1.5,
                strokeDasharray: style.dash || undefined,
              }}
            />
          );
        })}
        <text x={PLOT.left} y={PLOT.height - 6} textAnchor="start">
          {first}
        </text>
        <text x={PLOT.width - PLOT.right} y={PLOT.height - 6} textAnchor="end">
          {last}
        </text>
      </PlotSvg>
      <ul className="rebased-instrument-comparison__legend">
        {series.map((s, k) => {
          const end = endValue(aligned[k] ?? []);
          return (
            <li key={s.name}>
              {s.name}: {end === null ? "no value" : fixed2(end)}
            </li>
          );
        })}
      </ul>
    </ChartFrame>
  );
}
