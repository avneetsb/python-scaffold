/** Places each item in the currently shortest column, in order; returns the item indexes per column. */
export function masonryColumns(heights: readonly number[], columns: number): number[][] {
  const cols = Math.min(6, Math.max(1, Math.round(Number.isFinite(columns) ? columns : 3)));
  const out: number[][] = Array.from({ length: cols }, () => []);
  const totals = new Array<number>(cols).fill(0);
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
}

/** MasonryGrids: tiles of uneven height packed into columns, each new tile going to the shortest column (ADR-0014). */
export function MasonryGrids({ heights = [120, 80, 200, 60], columns = 2 }: MasonryGridsProps) {
  const cols = masonryColumns(heights, columns);
  return (
    <div
      role="list"
      aria-label="Gallery"
      data-columns={cols.length}
      style={{ display: "flex", gap: 8 }}
    >
      {cols.map((col, c) => (
        <div key={c} role="presentation">
          {col.map((i) => (
            <div key={i} role="listitem" style={{ height: heights[i] ?? 0 }} data-tile={i} />
          ))}
        </div>
      ))}
    </div>
  );
}
