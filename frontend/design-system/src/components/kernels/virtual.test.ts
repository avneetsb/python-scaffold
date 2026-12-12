import { describe, expect, it } from "vitest";
import { computeWindow, computeWindowVariable, gridRowAttrs, totalHeight } from "./virtual";

// 50 rows of 20 px in a 100 px viewport with 2 rows of overscan.
const base = { viewportHeight: 100, rowCount: 50, rowHeight: 20, overscan: 2 };

describe("computeWindow (fixed rows)", () => {
  it("at the top, mounts rows 0 to 6 with no top spacer", () => {
    expect(computeWindow({ ...base, scrollTop: 0 })).toEqual({
      start: 0,
      end: 7,
      padTop: 0,
      padBottom: 860,
    });
  });

  it("mid-list at scrollTop 200 mounts rows 8 to 16 with spacers 160 and 660", () => {
    expect(computeWindow({ ...base, scrollTop: 200 })).toEqual({
      start: 8,
      end: 17,
      padTop: 160,
      padBottom: 660,
    });
  });

  it("near the end clamps the window at the last row", () => {
    expect(computeWindow({ ...base, scrollTop: 980 })).toEqual({
      start: 47,
      end: 50,
      padTop: 940,
      padBottom: 0,
    });
  });

  it("without overscan at scrollTop 50 mounts rows 2 to 7", () => {
    expect(computeWindow({ ...base, overscan: 0, scrollTop: 50 })).toEqual({
      start: 2,
      end: 8,
      padTop: 40,
      padBottom: 840,
    });
  });

  it("mounted rows plus both spacers always equal the total height", () => {
    const w = computeWindow({ ...base, scrollTop: 200 });
    const mounted = (w.end - w.start) * 20;
    expect(mounted + w.padTop + w.padBottom).toBe(totalHeight(50, 20));
  });

  it("an empty list mounts nothing", () => {
    expect(computeWindow({ ...base, rowCount: 0, scrollTop: 0 })).toEqual({
      start: 0,
      end: 0,
      padTop: 0,
      padBottom: 0,
    });
  });

  it("a negative scrollTop is treated as the top", () => {
    expect(computeWindow({ ...base, scrollTop: -40 }).start).toBe(0);
  });

  it("rejects a non-positive row or viewport height", () => {
    expect(() => computeWindow({ ...base, rowHeight: 0, scrollTop: 0 })).toThrow();
    expect(() => computeWindow({ ...base, viewportHeight: 0, scrollTop: 0 })).toThrow();
  });
});

describe("totalHeight", () => {
  it("50 rows of 20 px is 1000 px", () => {
    expect(totalHeight(50, 20)).toBe(1000);
  });
});

describe("computeWindowVariable (variable row heights)", () => {
  // Heights 10, 20, 30, 40: offsets 0, 10, 30, 60, 100.
  const heights = [10, 20, 30, 40];

  it("at the top with no overscan mounts rows 0 and 1", () => {
    expect(computeWindowVariable(0, 25, heights, 0)).toEqual({
      start: 0,
      end: 2,
      padTop: 0,
      padBottom: 70,
    });
  });

  it("scrolled to a row boundary mounts the row that starts there", () => {
    expect(computeWindowVariable(30, 25, heights, 0)).toEqual({
      start: 2,
      end: 3,
      padTop: 30,
      padBottom: 40,
    });
  });

  it("overscan adds a row on each side and clamps at the ends", () => {
    expect(computeWindowVariable(10, 25, heights, 1)).toEqual({
      start: 0,
      end: 4,
      padTop: 0,
      padBottom: 0,
    });
  });

  it("uniform heights give the same window as the fixed-height computeWindow", () => {
    const uniform = Array.from({ length: 50 }, () => 20);
    expect(computeWindowVariable(200, 100, uniform, 2)).toEqual(
      computeWindow({
        scrollTop: 200,
        viewportHeight: 100,
        rowCount: 50,
        rowHeight: 20,
        overscan: 2,
      }),
    );
  });

  it("an empty list mounts nothing", () => {
    expect(computeWindowVariable(0, 100, [], 2)).toEqual({
      start: 0,
      end: 0,
      padTop: 0,
      padBottom: 0,
    });
  });

  it("rejects a non-positive row height", () => {
    expect(() => computeWindowVariable(0, 100, [10, 0], 0)).toThrow();
  });
});

describe("gridRowAttrs (APG grid counts include the header row)", () => {
  it("the first data row of 50 is rowindex 2 of rowcount 51", () => {
    expect(gridRowAttrs(0, 50)).toEqual({ "aria-rowindex": 2, "aria-rowcount": 51 });
  });
});
