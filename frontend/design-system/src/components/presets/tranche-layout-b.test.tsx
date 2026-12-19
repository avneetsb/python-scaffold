import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AspectRatioBoxes, safeRatio } from "./aspect-ratio-boxes";
import { ResizablePanels, clampSize } from "./resizable-panels";
import { SplitPanes, clampSplit } from "./split-panes";
import { ResponsiveGridSystems, columnsFor } from "./responsive-grid-systems";

describe("safeRatio", () => {
  it("keeps positive ratios and falls back to square otherwise", () => {
    expect(safeRatio(16, 9)).toEqual({ width: 16, height: 9 });
    expect(safeRatio(0, 9)).toEqual({ width: 1, height: 1 });
    expect(safeRatio(Number.NaN, 2)).toEqual({ width: 1, height: 1 });
  });
});

describe("AspectRatioBoxes", () => {
  it("states its ratio", () => {
    const { container } = render(<AspectRatioBoxes ratioWidth={4} ratioHeight={3} />);
    expect(container.querySelector("[data-ratio]")?.getAttribute("data-ratio")).toBe("4:3");
  });
});

describe("clampSize", () => {
  it("keeps the size between the limits and resolves non-finite to the minimum", () => {
    expect(clampSize(100, 150, 600)).toBe(150);
    expect(clampSize(900, 150, 600)).toBe(600);
    expect(clampSize(Number.NaN, 150, 600)).toBe(150);
  });
});

describe("ResizablePanels", () => {
  it("widens and narrows within its limits and reports the clamped size", () => {
    const onResize = vi.fn();
    render(<ResizablePanels initial={160} min={150} max={600} onResize={onResize} />);
    fireEvent.click(screen.getByRole("button", { name: "Narrower" }));
    expect(onResize).toHaveBeenLastCalledWith(150);
    fireEvent.click(screen.getByRole("button", { name: "Wider" }));
    expect(onResize).toHaveBeenLastCalledWith(200);
  });
});

describe("clampSplit", () => {
  it("never lets either side drop below its minimum", () => {
    expect(clampSplit(2, 10)).toBe(10);
    expect(clampSplit(97, 10)).toBe(90);
    expect(clampSplit(Number.NaN, 10)).toBe(50);
  });
});

describe("SplitPanes", () => {
  it("moves the divider and reports the clamped position", () => {
    const onMove = vi.fn();
    const { container } = render(<SplitPanes initial={12} minPercent={10} onMove={onMove} />);
    fireEvent.click(screen.getByRole("button", { name: "Move divider left" }));
    expect(onMove).toHaveBeenLastCalledWith(10);
    expect(container.querySelector("[data-split]")?.getAttribute("data-split")).toBe("10");
  });
});

describe("columnsFor and ResponsiveGridSystems", () => {
  it("uses one, two or three columns by width breakpoint", () => {
    expect(columnsFor(500)).toBe(1);
    expect(columnsFor(800)).toBe(2);
    expect(columnsFor(1200)).toBe(3);
  });

  it("states the column count it used", () => {
    const { container } = render(<ResponsiveGridSystems width={1200} />);
    expect(container.querySelector("[data-columns]")?.getAttribute("data-columns")).toBe("3");
  });
});
