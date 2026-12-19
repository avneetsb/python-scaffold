/**
 * Chart engine geometry: the pure part of the canvas series body, pointer
 * overlay and SVG axes (research canvas.md).
 *
 * Linear scales map a data domain to a pixel range; nearest-index hit testing
 * finds the data point under the pointer on the overlay; pixel rounding keeps
 * one-pixel lines crisp. Pure numbers, so it is tested without a canvas. The
 * draw calls and the 16.7 ms frame gate belong to the chart component and the
 * browser perf gate. No runtime dependency.
 */

export interface LinearScale {
  readonly domainMin: number;
  readonly domainMax: number;
  readonly rangeMin: number; // pixel at domainMin
  readonly rangeMax: number; // pixel at domainMax
}

/** Map a data value to a pixel. Degenerate domains map to the range start. Pure. */
export function scale(s: LinearScale, value: number): number {
  const span = s.domainMax - s.domainMin;
  if (span === 0) return s.rangeMin;
  return s.rangeMin + ((value - s.domainMin) / span) * (s.rangeMax - s.rangeMin);
}

/** Map a pixel back to a data value (inverse of `scale`). Pure. */
export function invert(s: LinearScale, pixel: number): number {
  const range = s.rangeMax - s.rangeMin;
  if (range === 0) return s.domainMin;
  return s.domainMin + ((pixel - s.rangeMin) / range) * (s.domainMax - s.domainMin);
}

/**
 * Index of the x value nearest the pointer, for sorted `xs`. Returns -1 for an
 * empty series. Ties resolve to the earlier index. Binary search, O(log n). Pure.
 */
export function nearestIndex(xs: readonly number[], x: number): number {
  if (xs.length === 0) return -1;
  let lo = 0;
  let hi = xs.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if ((xs[mid] ?? 0) < x) lo = mid + 1;
    else hi = mid;
  }
  if (lo === 0) return 0;
  const prev = xs[lo - 1] ?? 0;
  const cur = xs[lo] ?? 0;
  return x - prev <= cur - x ? lo - 1 : lo;
}

/** Round to the nearest half pixel so one-pixel strokes sit on the pixel grid. Pure. */
export function crisp(pixel: number): number {
  return Math.round(pixel - 0.5) + 0.5;
}
