import { niceAxis, PLOT, seriesPath } from "../chart-plot";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "metric-sparkline-grid";
const CONTAINER_CSS = [
  "[data-metric-sparkline-grid-root] ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1fr; gap: var(--ds-space-3); }",
  "[data-metric-sparkline-grid-root] li { display: grid; gap: var(--ds-space-1); padding: var(--ds-space-3); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-md); color: var(--ds-text); }",
  "[data-metric-sparkline-grid-root] .metric-sparkline-grid__latest { font-size: var(--ds-text-lg); font-weight: var(--ds-weight-semibold); font-variant-numeric: tabular-nums; }",
  "[data-metric-sparkline-grid-root] .metric-sparkline-grid__move { color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  "[data-metric-sparkline-grid-root] .metric-sparkline-grid__plot { width: 100%; height: 56px; display: block; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-metric-sparkline-grid-root] ul { grid-template-columns: repeat(2, minmax(0, 1fr)); }",
  ),
].join("\n");

/**
 * One metric over time. Values are integers in the metric's own unit (minor units for money, counts, or basis
 * points), so every figure shown is exact. Oldest first.
 */
export interface MetricSeries {
  readonly name: string;
  readonly values: readonly number[];
}

/** The change from the first value to the last, in words with the exact figure. Pure. */
export function moveWords(values: readonly number[]): string {
  const first = values[0];
  const last = values[values.length - 1];
  if (first === undefined || last === undefined) return "no values";
  const change = last - first;
  if (change > 0) return `up ${change} from first ${first}`;
  if (change < 0) return `down ${-change} from first ${first}`;
  return `unchanged from first ${first}`;
}

/** The text of one sparkline: point count, latest value and the move. Pure. */
export function metricSummary(series: MetricSeries): string {
  const { name, values } = series;
  if (values.length === 0) return `${name}: no values.`;
  return `${name}: ${values.length} points, latest ${values[values.length - 1]}, ${moveWords(values)}.`;
}

const DEFAULT_METRICS: readonly MetricSeries[] = [
  { name: "Net P&L (USD minor)", values: [1200, 900, 1500, 1100, 1800, 1650] },
  { name: "Trades", values: [12, 15, 11, 14, 18, 16] },
  { name: "Max drawdown (USD minor)", values: [400, 400, 650, 300, 300, 120] },
  { name: "Win rate (bps)", values: [5200, 5000, 5000, 5300, 5400, 5400] },
];

export interface MetricSparklineGridProps {
  metrics?: readonly MetricSeries[];
  label?: string;
}

/**
 * MetricSparklineGrid: one sparkline per metric in a grid, one column on narrow containers and two from md (640 px).
 * Each cell gives the name, the latest value and the move from the first value in words, and the sparkline's
 * description carries the same figures, so the trend is not conveyed by the line alone (research fin-compare-extra.md,
 * side-by-side metrics; fin-compare.md). Lines use the brand token and no axis is drawn, because the figures are read
 * from the text.
 */
export function MetricSparklineGrid({
  metrics = DEFAULT_METRICS,
  label = "Metric sparkline grid",
}: MetricSparklineGridProps) {
  return (
    <div
      data-metric-sparkline-grid-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="metric-sparkline-grid" label={label} aria-label={label}>
        <ul>
          {metrics.map((metric) => {
            const values = metric.values;
            const latest = values[values.length - 1];
            const axis =
              values.length === 0
                ? niceAxis(0, 1)
                : niceAxis(Math.min(...values), Math.max(...values));
            return (
              <li key={metric.name}>
                <span className="metric-sparkline-grid__latest">
                  {metric.name}: {latest === undefined ? "no value" : latest}
                </span>
                <span className="metric-sparkline-grid__move">{moveWords(values)}</span>
                <svg
                  className="metric-sparkline-grid__plot"
                  viewBox={`0 0 ${PLOT.width} ${PLOT.height}`}
                  preserveAspectRatio="none"
                  role="img"
                  aria-label={metricSummary(metric)}
                >
                  <path
                    d={seriesPath(values, values.length, axis.y)}
                    vectorEffect="non-scaling-stroke"
                    style={{ fill: "none", stroke: "var(--ds-color-brand-600)", strokeWidth: 2 }}
                  />
                </svg>
              </li>
            );
          })}
        </ul>
      </DsSurface>
    </div>
  );
}
