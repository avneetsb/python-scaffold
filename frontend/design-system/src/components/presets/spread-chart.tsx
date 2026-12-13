import { ChartFrame, type ChartStateProps } from "../chart-frame";
import { fixed2, niceAxis, PLOT, PlotSvg, seriesPath, ValueGrid, type Axis } from "../chart-plot";
import { crisp, scale } from "../kernels/chart-geometry";
import type { DsSurfaceProps } from "../surface";

/**
 * The spread of two instruments as a ratio a / b per bar, with its mean and population standard deviation over the
 * valid ratios, and the z-score of the latest ratio. A bar with b equal to zero has no ratio (null). Null when fewer
 * than two ratios are valid, because a deviation needs two points. Pure.
 */
export interface SpreadStats {
  readonly ratios: readonly (number | null)[];
  readonly mean: number;
  readonly sd: number;
  readonly latest: number;
  readonly z: number;
}

export function spreadStats(a: readonly number[], b: readonly number[]): SpreadStats | null {
  const ratios = a.map((value, i) => {
    const denominator = b[i];
    return denominator === undefined || denominator === 0 ? null : value / denominator;
  });
  const valid = ratios.filter((r): r is number => r !== null);
  if (valid.length < 2) return null;
  const mean = valid.reduce((sum, r) => sum + r, 0) / valid.length;
  const variance = valid.reduce((sum, r) => sum + (r - mean) * (r - mean), 0) / valid.length;
  const sd = Math.sqrt(variance);
  const latest = valid[valid.length - 1] ?? mean;
  const z = sd === 0 ? 0 : (latest - mean) / sd;
  return { ratios, mean, sd, latest, z };
}

/** Where the latest ratio sits against its own range, in words: above +1 SD, below -1 SD, or within 1 SD. Pure. */
export function spreadZone(z: number): string {
  if (z > 1) return "above +1 SD";
  if (z < -1) return "below -1 SD";
  return "within 1 SD of the mean";
}

/** A z-score to two places with an explicit sign, and no sign on zero. Pure. */
export function signedZ(z: number): string {
  const text = fixed2(z);
  return text.startsWith("-") || text === "0.00" ? text : `+${text}`;
}

/** Description with the exact figures: the latest ratio, the mean, the SD, the z-score and its position. Pure. */
export function describeSpread(stats: SpreadStats, bars: number): string {
  const valid = stats.ratios.filter((r) => r !== null).length;
  return `Ratio of a to b over ${valid} of ${bars} bars: latest ${stats.latest.toFixed(4)}, mean ${stats.mean.toFixed(4)}, SD ${stats.sd.toFixed(4)}, z ${signedZ(stats.z)}, ${spreadZone(stats.z)}.`;
}

/** Axis over the ratios and the mean plus or minus one SD, so the bands are always on the plot. */
function spreadAxis(stats: SpreadStats): Axis {
  const valid = stats.ratios.filter((r): r is number => r !== null);
  return niceAxis(
    Math.min(...valid, stats.mean - stats.sd),
    Math.max(...valid, stats.mean + stats.sd),
  );
}

const DEFAULT_A: readonly number[] = [10000, 10120, 10060, 10200, 10150, 10090, 10240, 10300];
const DEFAULT_B: readonly number[] = [5000, 5010, 5040, 5030, 5060, 5050, 5040, 5080];

export interface SpreadChartProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  /** Level of the first instrument, one per bar, oldest first. */
  a?: readonly number[];
  /** Level of the second instrument, one per bar, in the same order as `a`. */
  b?: readonly number[];
  title?: string;
}

/**
 * SpreadChart: the ratio of two instruments over time, with the mean and the bands at plus and minus one standard
 * deviation (research spread-chart.md, BackQuant). The ratio is shown, not the raw price difference, because the raw
 * difference alone is not statistically meaningful (QuantRocket). The description gives the latest ratio, the bands and
 * the z-score in words, and the bands are labelled on the plot, so position is not conveyed by color alone.
 */
export function SpreadChart({
  a = DEFAULT_A,
  b = DEFAULT_B,
  title = "Spread chart",
  loading,
  error,
  ...surface
}: SpreadChartProps) {
  const stats = spreadStats(a, b);
  const axis = stats === null ? niceAxis(0, 1) : spreadAxis(stats);
  return (
    <ChartFrame
      component="spread-chart"
      label={title}
      empty={stats === null}
      emptyMessage="A ratio spread needs two bars with a non-zero b."
      loading={loading}
      error={error}
      {...surface}
    >
      {stats === null ? null : (
        <PlotSvg description={describeSpread(stats, a.length)}>
          <ValueGrid axis={axis} format={fixed2} />
          <Band value={stats.mean} axis={axis} label="mean" dash="6 4" />
          <Band value={stats.mean + stats.sd} axis={axis} label="+1 SD" dash="2 3" />
          <Band value={stats.mean - stats.sd} axis={axis} label="-1 SD" dash="2 3" />
          <path
            d={seriesPath(stats.ratios, stats.ratios.length, axis.y)}
            style={{ fill: "none", stroke: "var(--ds-color-brand-600)", strokeWidth: 1.5 }}
          />
        </PlotSvg>
      )}
    </ChartFrame>
  );
}

/** A horizontal band line across the plot, labelled at its right end. */
function Band({
  value,
  axis,
  label,
  dash,
}: {
  value: number;
  axis: Axis;
  label: string;
  dash: string;
}) {
  const y = crisp(scale(axis.y, value));
  return (
    <g data-band={label}>
      <line
        x1={PLOT.left}
        x2={PLOT.width - PLOT.right}
        y1={y}
        y2={y}
        style={{ stroke: "var(--ds-text-muted)", strokeWidth: 1, strokeDasharray: dash }}
      />
      <text x={PLOT.width - PLOT.right} y={y - 4} textAnchor="end">
        {label}
      </text>
    </g>
  );
}
