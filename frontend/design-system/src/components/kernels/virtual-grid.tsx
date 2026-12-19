import { useState, type KeyboardEvent, type ReactNode } from "react";
import { computeWindow, gridRowAttrs } from "./virtual";
import { moveCell, type GridKey } from "./grid-cells";

/**
 * Virtualized grid (virtual table kernel): renders only the rows inside the
 * viewport plus overscan, with APG grid semantics. Each rendered row carries
 * aria-rowindex and aria-rowcount (header row counted), one cell holds the roving
 * tab stop, and arrow keys move it through `moveCell`. Pure window and movement
 * math lives in virtual.ts and grid-cells.ts. No runtime dependency.
 */

export interface VirtualGridProps {
  label: string;
  rowCount: number;
  colCount: number;
  rowHeight: number;
  viewportHeight: number;
  scrollTop: number;
  overscan?: number;
  renderCell: (row: number, col: number) => ReactNode;
}

const KEYS: readonly string[] = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"];

export function VirtualGrid({
  label,
  rowCount,
  colCount,
  rowHeight,
  viewportHeight,
  scrollTop,
  overscan = 2,
  renderCell,
}: VirtualGridProps) {
  const [focus, setFocus] = useState({ row: 0, col: 0 });
  const win = computeWindow({ scrollTop, viewportHeight, rowCount, rowHeight, overscan });

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!KEYS.includes(e.key)) return;
    e.preventDefault();
    setFocus((p) => moveCell(p, rowCount, colCount, e.key as GridKey, e.ctrlKey));
  }

  const rows: ReactNode[] = [];
  for (let r = win.start; r < win.end; r++) {
    const attrs = gridRowAttrs(r, rowCount);
    const cells: ReactNode[] = [];
    for (let c = 0; c < colCount; c++) {
      const active = focus.row === r && focus.col === c;
      cells.push(
        <div
          key={c}
          role="gridcell"
          tabIndex={active ? 0 : -1}
          data-active={active ? "true" : undefined}
        >
          {renderCell(r, c)}
        </div>,
      );
    }
    rows.push(
      <div key={r} role="row" {...attrs} style={{ height: rowHeight }}>
        {cells}
      </div>,
    );
  }

  return (
    <div
      role="grid"
      aria-label={label}
      aria-rowcount={rowCount + 1}
      aria-colcount={colCount}
      onKeyDown={onKeyDown}
    >
      <div style={{ height: win.padTop }} aria-hidden="true" />
      {rows}
      <div style={{ height: win.padBottom }} aria-hidden="true" />
    </div>
  );
}
