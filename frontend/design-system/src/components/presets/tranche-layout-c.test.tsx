import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FlexboxContainers, safeAlignment, safeDirection } from "./flexbox-containers";
import { ScrollAreasViewports, scrollPercent } from "./scroll-areas-viewports";
import { Spacers, spacerPx } from "./spacers";
import { VerticalLists } from "./vertical-lists";

describe("spacerPx", () => {
  it("bounds the size to 0 to 256 pixels", () => {
    expect(spacerPx(-4)).toBe(0);
    expect(spacerPx(999)).toBe(256);
    expect(spacerPx(12.4)).toBe(12);
    expect(spacerPx(Number.NaN)).toBe(0);
  });
});

describe("Spacers", () => {
  it("renders at its bounded height", () => {
    const { container } = render(<Spacers size={5000} />);
    expect(container.querySelector("[data-size]")?.getAttribute("data-size")).toBe("256");
  });
});

describe("safeDirection and safeAlignment", () => {
  it("accept only the listed values and fall back otherwise", () => {
    expect(safeDirection("column")).toBe("column");
    expect(safeDirection("diagonal")).toBe("row");
    expect(safeAlignment("center")).toBe("center");
    expect(safeAlignment("middle")).toBe("start");
  });
});

describe("FlexboxContainers", () => {
  it("applies valid settings and falls back for invalid ones", () => {
    const { container } = render(<FlexboxContainers direction="diagonal" align="end" />);
    const box = container.querySelector("[data-direction]");
    expect(box?.getAttribute("data-direction")).toBe("row");
    expect(box?.getAttribute("data-align")).toBe("end");
  });
});

describe("scrollPercent", () => {
  it("is the share of scrollable distance covered, clamped to 0 to 100", () => {
    expect(scrollPercent(50, 300, 100)).toBe(25);
    expect(scrollPercent(999, 300, 100)).toBe(100);
    expect(scrollPercent(10, 80, 100)).toBe(0);
  });
});

describe("ScrollAreasViewports", () => {
  it("reports progress as the reader scrolls", () => {
    const onScrollProgress = vi.fn();
    const { container } = render(<ScrollAreasViewports onScrollProgress={onScrollProgress} />);
    const region = screen.getByRole("region", { name: "Scrollable content" });
    expect(region).toBeInTheDocument();
    fireEvent.scroll(region);
    expect(container.querySelector("[data-progress]")?.getAttribute("data-progress")).toBe("0");
    expect(onScrollProgress).toHaveBeenCalled();
  });
});

describe("VerticalLists", () => {
  it("shows the count and an explicit empty state", () => {
    const { container, rerender } = render(<VerticalLists />);
    expect(container.querySelector("[data-count]")?.getAttribute("data-count")).toBe("3");
    rerender(<VerticalLists items={[]} />);
    expect(screen.getByText("No items")).toBeInTheDocument();
  });
});
