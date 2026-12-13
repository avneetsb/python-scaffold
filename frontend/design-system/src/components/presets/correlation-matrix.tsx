import { fixed2 } from "../chart-plot";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "correlation-matrix";
const CONTAINER_CSS = [
  "[data-correlation-matrix-root] table { border-collapse: collapse; font-variant-numeric: tabular-nums; }",
  "[data-correlation-matrix-root] th, [data-correlation-matrix-root] td { padding: var(--ds-space-2); text-align: center; border: 1px solid var(--ds-border); }",
  "[data-correlation-matrix-root] th { font-size: var(--ds-text-sm); color: var(--ds-text-muted); font-weight: var(--ds-weight-medium); }",
  "[data-correlation-matrix-root] tbody th { text-align: start; }",
  "[data-correlation-matrix-root] td { color: var(--ds-text); min-width: 44px; min-height: 44px; }",
  "[data-correlation-matrix-root] .correlation-matrix__caption { color: var(--ds-text-muted); font-size: var(--ds-text-sm); margin-block-end: var(--ds-space-2); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-correlation-matrix-root] th, [data-correlation-matrix-root] td { padding: var(--ds-space-3); }",
  ),
].join("\n");

/**
 * Pearson's linear correlation of two equal-length series, in -1 to 1. Null when there are fewer than two points, the
 * lengths differ, or either series is flat (no variance, so the coefficient is undefined). Pure. Not money: the result
 * is a float, shown to two places (research correlation-matrix, Mataf: the standard Pearson coefficient).
 */
export function pearson(x: readonly number[], y: readonly number[]): number | null {
  const n = x.length;
  if (n < 2 || y.length !== n) return null;
  const mx = x.reduce((sum, v) => sum + v, 0) / n;
  const my = y.reduce((sum, v) => sum + v, 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    const dx = (x[i] ?? 0) - mx;
    const dy = (y[i] ?? 0) - my;
    sxy += dx * dy;
    sxx += dx * dx;
    syy += dy * dy;
  }
  if (sxx === 0 || syy === 0) return null;
  return sxy / Math.sqrt(sxx * syy);
}

/** The square matrix of pairwise correlations between the series, row i and column j for series i and j. Pure. */
export function correlationMatrix(series: readonly (readonly number[])[]): (number | null)[][] {
  return series.map((a) => series.map((b) => pearson(a, b)));
}

/** A cell's value in two places, or "n/a" for an undefined coefficient. Pure. */
export function cellText(r: number | null): string {
  return r === null ? "n/a" : fixed2(r);
}

const DEFAULT_LABELS: readonly string[] = ["SPY", "QQQ", "TLT"];
const DEFAULT_RETURNS: readonly (readonly number[])[] = [
  [120, -80, 45, 200, -150, 60],
  [150, -90, 50, 230, -170, 70],
  [-40, 30, -10, -60, 55, -20],
];

export interface CorrelationMatrixProps {
  /** One label per series, in the same order as `returns`. */
  labels?: readonly string[];
  /** Periodic returns, one series per instrument, equal lengths, oldest first. Prices are not correlated directly. */
  returns?: readonly (readonly number[])[];
  label?: string;
}

/**
 * CorrelationMatrix: pairwise Pearson correlation of returns in a square table (research correlation-matrix.md: OANDA
 * and Mataf). The signed value is written in each cell and no color is used, so the reading does not depend on color;
 * the scale is fixed at -1 to 1 and the caption says the method is linear Pearson. Cells that cannot be computed read
 * n/a.
 */
export function CorrelationMatrix({
  labels = DEFAULT_LABELS,
  returns = DEFAULT_RETURNS,
  label = "Correlation matrix",
}: CorrelationMatrixProps) {
  const matrix = correlationMatrix(returns);
  const periods = returns[0]?.length ?? 0;
  return (
    <div
      data-correlation-matrix-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="correlation-matrix" label={label} aria-label={label}>
        <p className="correlation-matrix__caption">
          Pearson correlation of returns over {periods} periods, from -1.00 to 1.00. Linear only.
        </p>
        <table>
          <caption>Correlation between each pair of instruments</caption>
          <thead>
            <tr>
              <td />
              {labels.map((name) => (
                <th key={name} scope="col">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, i) => (
              <tr key={labels[i] ?? i}>
                <th scope="row">{labels[i] ?? String(i)}</th>
                {row.map((r, j) => (
                  <td key={j} data-row={labels[i] ?? i} data-column={labels[j] ?? j}>
                    {cellText(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </DsSurface>
    </div>
  );
}
