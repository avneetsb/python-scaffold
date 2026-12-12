/**
 * Two-dimensional cell movement for the APG grid pattern (virtual table kernel):
 * arrows move one cell, Home and End go to the row's first and last cell,
 * Ctrl+Home and Ctrl+End go to the grid's first and last cell. The focus stops at
 * the edge (APG grid: focus does not wrap). Pure; no DOM. No runtime dependency.
 */

export interface CellPos {
  readonly row: number;
  readonly col: number;
}

export type GridKey = "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight" | "Home" | "End";

/** Next cell for a key. `ctrl` selects grid-wide Home and End. Clamps at the edges. Pure. */
export function moveCell(
  pos: CellPos,
  rows: number,
  cols: number,
  key: GridKey,
  ctrl = false,
): CellPos {
  if (rows <= 0 || cols <= 0) throw new Error("Grid must have at least one row and one column");
  const clampRow = (r: number) => Math.min(rows - 1, Math.max(0, r));
  const clampCol = (c: number) => Math.min(cols - 1, Math.max(0, c));
  switch (key) {
    case "ArrowUp":
      return { row: clampRow(pos.row - 1), col: pos.col };
    case "ArrowDown":
      return { row: clampRow(pos.row + 1), col: pos.col };
    case "ArrowLeft":
      return { row: pos.row, col: clampCol(pos.col - 1) };
    case "ArrowRight":
      return { row: pos.row, col: clampCol(pos.col + 1) };
    case "Home":
      return ctrl ? { row: 0, col: 0 } : { row: pos.row, col: 0 };
    case "End":
      return ctrl ? { row: rows - 1, col: cols - 1 } : { row: pos.row, col: cols - 1 };
    default:
      throw new Error(`Unknown grid key: ${String(key)}`);
  }
}
