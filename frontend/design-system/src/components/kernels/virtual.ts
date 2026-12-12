/**
 * Virtualized list kernel: windowing math for fixed-height rows.
 *
 * Only the rows inside the viewport plus an overscan buffer are mounted. The
 * spacers above and below keep the scrollbar at the full content height, so
 * the browser's scroll position stays correct (research virtual.md). Pure
 * integer arithmetic, no DOM, so it is tested without a browser. No runtime dependency.
 */

export interface WindowSpec {
  readonly scrollTop: number; // px, >= 0
  readonly viewportHeight: number; // px, > 0
  readonly rowCount: number; // >= 0
  readonly rowHeight: number; // px, > 0 (fixed rows)
  readonly overscan: number; // rows, >= 0
}

export interface VisibleWindow {
  readonly start: number; // first mounted row index (inclusive)
  readonly end: number; // last mounted row index (exclusive)
  readonly padTop: number; // px spacer above the mounted rows
  readonly padBottom: number; // px spacer below the mounted rows
}

/** Rows to mount for a scroll position, with overscan and spacer heights. Pure. */
export function computeWindow(spec: WindowSpec): VisibleWindow {
  const { scrollTop, viewportHeight, rowCount, rowHeight, overscan } = spec;
  if (rowHeight <= 0 || viewportHeight <= 0)
    throw new Error("Row and viewport heights must be positive");
  if (rowCount <= 0) return { start: 0, end: 0, padTop: 0, padBottom: 0 };
  const top = Math.max(0, scrollTop);
  const firstVisible = Math.min(rowCount - 1, Math.floor(top / rowHeight));
  const lastVisible = Math.min(rowCount - 1, Math.floor((top + viewportHeight - 1) / rowHeight));
  const start = Math.max(0, firstVisible - overscan);
  const end = Math.min(rowCount, lastVisible + 1 + overscan);
  return {
    start,
    end,
    padTop: start * rowHeight,
    padBottom: (rowCount - end) * rowHeight,
  };
}

/** Total scrollable height of the content. Pure. */
export function totalHeight(rowCount: number, rowHeight: number): number {
  return rowCount * rowHeight;
}

/**
 * Windowing for variable row heights. `heights[i]` is the height of row i in px.
 * Offsets are prefix sums; the first visible row is found by binary search, so the
 * cost per scroll is logarithmic in the row count. Pure.
 */
export function computeWindowVariable(
  scrollTop: number,
  viewportHeight: number,
  heights: readonly number[],
  overscan: number,
): VisibleWindow {
  if (viewportHeight <= 0) throw new Error("Viewport height must be positive");
  const n = heights.length;
  if (n === 0) return { start: 0, end: 0, padTop: 0, padBottom: 0 };
  const offsets: number[] = [0];
  for (let i = 0; i < n; i++) {
    const h = heights[i] ?? 0;
    if (h <= 0) throw new Error(`Row ${i} height must be positive`);
    offsets.push((offsets[i] ?? 0) + h);
  }
  const top = Math.max(0, scrollTop);
  const bottom = top + viewportHeight;
  // First row whose end is beyond `top`: largest i with offsets[i] <= top.
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >>> 1;
    if ((offsets[mid] ?? 0) <= top) lo = mid;
    else hi = mid - 1;
  }
  const firstVisible = lo;
  let lastVisible = firstVisible;
  while (lastVisible < n - 1 && (offsets[lastVisible + 1] ?? 0) < bottom) lastVisible += 1;
  const start = Math.max(0, firstVisible - overscan);
  const end = Math.min(n, lastVisible + 1 + overscan);
  return {
    start,
    end,
    padTop: offsets[start] ?? 0,
    padBottom: (offsets[n] ?? 0) - (offsets[end] ?? 0),
  };
}

/** ARIA grid attributes for a mounted row: rowindex is 1-based and counts the header row. Pure. */
export function gridRowAttrs(
  rowIndex: number,
  totalRows: number,
): { "aria-rowindex": number; "aria-rowcount": number } {
  return { "aria-rowindex": rowIndex + 2, "aria-rowcount": totalRows + 1 };
}
