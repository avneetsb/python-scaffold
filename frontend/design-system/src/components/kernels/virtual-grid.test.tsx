import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { VirtualGrid } from "./virtual-grid";

const base = {
  label: "Prices",
  rowCount: 100,
  colCount: 2,
  rowHeight: 20,
  viewportHeight: 60,
  scrollTop: 0,
  overscan: 0,
};

describe("VirtualGrid", () => {
  it("mounts only the windowed rows, not all 100", () => {
    render(<VirtualGrid {...base} renderCell={(r, c) => `${r}:${c}`} />);
    expect(screen.getAllByRole("row")).toHaveLength(3);
  });

  it("gives the grid and each row the APG row counts, header counted", () => {
    render(<VirtualGrid {...base} renderCell={(r, c) => `${r}:${c}`} />);
    expect(screen.getByRole("grid", { name: "Prices" }).getAttribute("aria-rowcount")).toBe("101");
    expect(screen.getAllByRole("row")[0]?.getAttribute("aria-rowindex")).toBe("2");
  });

  it("exactly one cell is in the tab order, and arrow keys move it", () => {
    render(<VirtualGrid {...base} renderCell={(r, c) => `${r}:${c}`} />);
    const grid = screen.getByRole("grid", { name: "Prices" });
    const stops = () =>
      Array.from(document.querySelectorAll("[role=gridcell][tabindex='0']")).map(
        (el) => el.textContent,
      );
    expect(stops()).toEqual(["0:0"]);
    fireEvent.keyDown(grid, { key: "ArrowRight" });
    expect(stops()).toEqual(["0:1"]);
    fireEvent.keyDown(grid, { key: "ArrowDown" });
    expect(stops()).toEqual(["1:1"]);
  });
});
