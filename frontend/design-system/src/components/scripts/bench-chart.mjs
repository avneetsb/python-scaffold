/**
 * Perf harness: 100k-point chart bench and frame budget gate (node + browser).
 *
 * No runtime dependency. The caller injects the series draw function, so the
 * same bench runs in node (with a recording context) and in the browser (with
 * a real CanvasRenderingContext2D). Scale and point counts are parameters.
 *
 * API:
 *   makeSeries(n)                       -> { points, xScale, yScale } for n points
 *   benchChart({ draw, ctx, n, runs })  -> { n, runs, medianMs, maxMs, pixels }
 *   frameBudgetGate(result, budgetMs)   -> { pass, medianMs, budgetMs }
 *
 * `draw(ctx, points, xScale, yScale, color)` must return the pixel count drawn,
 * the same contract as drawSeries in kernels/chart-canvas.ts.
 * Default frame budget: 16.7 ms (60 fps).
 */

export const DEFAULT_FRAME_BUDGET_MS = 16.7;

/** Deterministic series: x is index, y is a bounded sine wave, so repeat runs compare. */
export function makeSeries(n) {
  const points = [];
  for (let i = 0; i < n; i += 1) {
    points[i] = { x: i, y: Math.sin(i / 100) * 50 + 50 };
  }
  const xScale = { domainMin: 0, domainMax: Math.max(n - 1, 1), rangeMin: 0, rangeMax: 800 };
  const yScale = { domainMin: 0, domainMax: 100, rangeMin: 400, rangeMax: 0 };
  return { points, xScale, yScale };
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

/** Time `draw` over `runs` repetitions of an n-point series. Median is the gate value. */
export function benchChart({ draw, ctx, n = 100000, runs = 5, color = "black" }) {
  if (typeof draw !== "function") throw new TypeError("benchChart: draw must be a function");
  if (!Number.isInteger(n) || n < 1)
    throw new RangeError("benchChart: n must be a positive integer");
  if (!Number.isInteger(runs) || runs < 1)
    throw new RangeError("benchChart: runs must be a positive integer");
  const { points, xScale, yScale } = makeSeries(n);
  const times = [];
  let pixels = 0;
  for (let r = 0; r < runs; r += 1) {
    const start = globalThis.performance.now();
    pixels = draw(ctx, points, xScale, yScale, color);
    times.push(globalThis.performance.now() - start);
  }
  return { n, runs, medianMs: median(times), maxMs: Math.max(...times), pixels };
}

/** Pass when the median run is within the frame budget. */
export function frameBudgetGate(result, budgetMs = DEFAULT_FRAME_BUDGET_MS) {
  if (!result || typeof result.medianMs !== "number")
    throw new TypeError("frameBudgetGate: result.medianMs required");
  return { pass: result.medianMs <= budgetMs, medianMs: result.medianMs, budgetMs };
}
