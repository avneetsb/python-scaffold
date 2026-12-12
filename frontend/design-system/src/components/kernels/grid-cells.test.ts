import { describe, expect, it } from "vitest";
import { moveCell } from "./grid-cells";

const grid = { rows: 4, cols: 3 };

describe("moveCell (APG grid, no wrap)", () => {
  it("arrows move one cell", () => {
    expect(moveCell({ row: 1, col: 1 }, grid.rows, grid.cols, "ArrowDown")).toEqual({
      row: 2,
      col: 1,
    });
    expect(moveCell({ row: 1, col: 1 }, grid.rows, grid.cols, "ArrowRight")).toEqual({
      row: 1,
      col: 2,
    });
  });

  it("focus stops at the edge instead of wrapping", () => {
    expect(moveCell({ row: 0, col: 0 }, grid.rows, grid.cols, "ArrowUp")).toEqual({
      row: 0,
      col: 0,
    });
    expect(moveCell({ row: 3, col: 2 }, grid.rows, grid.cols, "ArrowRight")).toEqual({
      row: 3,
      col: 2,
    });
  });

  it("Home and End stay in the row; Ctrl+Home and Ctrl+End go to the grid corners", () => {
    expect(moveCell({ row: 2, col: 1 }, grid.rows, grid.cols, "Home")).toEqual({ row: 2, col: 0 });
    expect(moveCell({ row: 2, col: 1 }, grid.rows, grid.cols, "End")).toEqual({ row: 2, col: 2 });
    expect(moveCell({ row: 2, col: 1 }, grid.rows, grid.cols, "End", true)).toEqual({
      row: 3,
      col: 2,
    });
    expect(moveCell({ row: 2, col: 1 }, grid.rows, grid.cols, "Home", true)).toEqual({
      row: 0,
      col: 0,
    });
  });

  it("rejects an empty grid", () => {
    expect(() => moveCell({ row: 0, col: 0 }, 0, 3, "ArrowDown")).toThrow();
  });
});
