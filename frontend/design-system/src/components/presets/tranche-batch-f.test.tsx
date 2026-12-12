import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CalendarHeatmaps, intensityLevel } from "./calendar-heatmaps";
import { FloatingToolbars } from "./floating-toolbars";
import { OrderBooks, cumulativeDepth } from "./order-books";
import { VerticalDividers } from "./vertical-dividers";

describe("intensityLevel", () => {
  it("is 0 for no activity and scales to 4 for the busiest day", () => {
    expect(intensityLevel(0, 8)).toBe(0);
    expect(intensityLevel(8, 8)).toBe(4);
    expect(intensityLevel(2, 8)).toBe(1);
    expect(intensityLevel(5, 0)).toBe(0);
  });
});

describe("CalendarHeatmaps", () => {
  it("shades each day relative to the busiest day and names its count", () => {
    const { container } = render(<CalendarHeatmaps />);
    expect(screen.getByRole("gridcell", { name: "2026-06-02: 8" }).getAttribute("data-level")).toBe(
      "4",
    );
    expect(container.querySelectorAll('[data-level="0"]')).toHaveLength(1);
  });
});

describe("cumulativeDepth", () => {
  it("accumulates size outward and treats bad sizes as zero", () => {
    expect(
      cumulativeDepth([
        { price: 1, size: 2 },
        { price: 2, size: Number.NaN },
        { price: 3, size: 5 },
      ]).map((l) => l.total),
    ).toEqual([2, 2, 7]);
  });
});

describe("OrderBooks", () => {
  it("shows cumulative depth on both sides", () => {
    const { container } = render(<OrderBooks />);
    const bids = container.querySelectorAll('[aria-label="Bids"] li');
    expect(bids[1]?.getAttribute("data-total")).toBe("10");
    const asks = container.querySelectorAll('[aria-label="Asks"] li');
    expect(asks[1]?.getAttribute("data-total")).toBe("8");
  });
});

describe("FloatingToolbars", () => {
  it("moves focus along the toolbar and reports activation", () => {
    const onActivate = vi.fn();
    render(<FloatingToolbars onActivate={onActivate} />);
    fireEvent.keyDown(screen.getByRole("button", { name: "Comment" }), { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Highlight" }).getAttribute("tabindex")).toBe("0");
    fireEvent.click(screen.getByRole("button", { name: "Share" }));
    expect(onActivate).toHaveBeenCalledWith("Share");
  });
});

describe("VerticalDividers", () => {
  it("is decorative without a label and a named separator with one", () => {
    const { container, rerender } = render(<VerticalDividers />);
    expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
    rerender(<VerticalDividers label="Sections" />);
    expect(screen.getByRole("separator", { name: "Sections" })).toBeInTheDocument();
  });
});
