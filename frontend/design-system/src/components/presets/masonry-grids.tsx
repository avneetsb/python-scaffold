import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "masonry";
const CONTAINER_CSS = [
  "[data-masonry-root] [data-masonry-columns] { display: flex; flex-direction: column; gap: 8px; }",
  "[data-masonry-root] [data-masonry-columns] > div { display: flex; flex-direction: column; gap: 8px; flex: 1 1 0; min-width: 0; }",
  "[data-masonry-root] [role='listitem'] { min-height: 44px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-masonry-root] [data-masonry-columns] { flex-direction: row; }",
  ),
].join("\n");

/** Places each item in the currently shortest column, in order; returns the item indexes per column. */
export function masonryColumns(heights: readonly number[], columns: number): number[][] {
  const cols = Math.min(6, Math.max(1, Math.round(Number.isFinite(columns) ? columns : 3)));
  const out: number[][] = Array.from({ length: cols }, () => []);
  const totals: number[] = Array.from({ length: cols }, () => 0);
  heights.forEach((h, i) => {
    const safe = Number.isFinite(h) && h > 0 ? h : 1;
    let target = 0;
    for (let c = 1; c < cols; c += 1) if ((totals[c] ?? 0) < (totals[target] ?? 0)) target = c;
    out[target]?.push(i);
    totals[target] = (totals[target] ?? 0) + safe;
  });
  return out;
}

export interface MasonryGridsProps {
  heights?: readonly number[];
  columns?: number;
  loading?: boolean;
  error?: string;
}

/**
 * MasonryGrids: tiles of uneven height packed into columns, each new tile going to the shortest column (ADR-0014).
 * Columns stack on narrow containers and sit side by side from 640 CSS pixels (md). Tiles keep a 44 CSS pixel minimum.
 */
export function MasonryGrids({
  heights = [120, 80, 200, 60],
  columns = 2,
  loading = false,
  error,
}: MasonryGridsProps) {
  const cols = masonryColumns(heights, columns);
  return (
    <div
      data-masonry-root
      data-columns={cols.length}
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      {error ? (
        <p role="alert">{error}</p>
      ) : loading ? (
        <p role="status" aria-live="polite">
          Loading tiles
        </p>
      ) : heights.length === 0 ? (
        <p>No tiles yet.</p>
      ) : (
        <div role="list" aria-label="Gallery" data-masonry-columns>
          {cols.map((col, c) => (
            <div key={c} role="presentation">
              {col.map((i) => (
                <div
                  key={i}
                  role="listitem"
                  data-tile={i}
                  style={{ height: `${Number.isFinite(heights[i]) ? heights[i] : 0}px` }}
                >
                  Tile {i + 1}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
