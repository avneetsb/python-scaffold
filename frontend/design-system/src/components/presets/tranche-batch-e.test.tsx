import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { InfiniteScrollTriggers, shouldLoadMore } from "./infinite-scroll-triggers";
import { KnobDialControls, clampKnob, knobAngle } from "./knob-dial-controls";
import { MasonryGrids, masonryColumns } from "./masonry-grids";

describe("masonryColumns", () => {
  it("places each tile in the shortest column", () => {
    expect(masonryColumns([100, 50, 30, 80], 2)).toEqual([[0], [1, 2, 3]]);
  });

  it("bounds the column count", () => {
    expect(masonryColumns([1, 2], 0)).toHaveLength(1);
    expect(masonryColumns([1], 40)).toHaveLength(6);
  });
});

describe("MasonryGrids", () => {
  it("states its column count", () => {
    const { container } = render(<MasonryGrids columns={2} />);
    expect(container.querySelector("[data-columns]")?.getAttribute("data-columns")).toBe("2");
  });
});

describe("clampKnob and knobAngle", () => {
  it("clamps the value and maps it across a 270 degree sweep", () => {
    expect(clampKnob(150, 0, 100)).toBe(100);
    expect(clampKnob(Number.NaN, 0, 100)).toBe(0);
    expect(knobAngle(0, 0, 100)).toBe(-135);
    expect(knobAngle(100, 0, 100)).toBe(135);
    expect(knobAngle(50, 0, 100)).toBe(0);
  });
});

describe("KnobDialControls", () => {
  it("reports the clamped step when turned up at the top of its range", () => {
    const onChange = vi.fn();
    const { container } = render(
      <KnobDialControls value={100} min={0} max={100} onChange={onChange} />,
    );
    const knob = container.querySelector('[role="slider"]') as HTMLElement;
    knob.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    expect(onChange).toHaveBeenLastCalledWith(100);
  });
});

describe("shouldLoadMore", () => {
  it("loads only when near the end and more content exists", () => {
    expect(shouldLoadMore(0, 300, 500, 100, true)).toBe(false);
    expect(shouldLoadMore(20, 400, 500, 100, true)).toBe(true);
    expect(shouldLoadMore(200, 400, 500, 100, false)).toBe(false);
  });
});

describe("InfiniteScrollTriggers", () => {
  it("requests the next page when near the bottom", () => {
    const onLoad = vi.fn();
    render(
      <InfiniteScrollTriggers
        scrollTop={300}
        viewport={400}
        total={500}
        threshold={100}
        onLoad={onLoad}
      />,
    );
    expect(onLoad).toHaveBeenCalled();
  });
});
