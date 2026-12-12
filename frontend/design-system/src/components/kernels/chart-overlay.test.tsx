import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { ChartOverlay, hoverIndex } from "./chart-overlay";

const xScale = { domainMin: 0, domainMax: 10, rangeMin: 0, rangeMax: 100 };
const xs = [0, 2, 4, 6, 8, 10];

describe("hoverIndex", () => {
  it("maps a pixel to the nearest data index through the inverse scale", () => {
    expect(hoverIndex(xs, 0, xScale)).toBe(0);
    expect(hoverIndex(xs, 50, xScale)).toBe(2);
    expect(hoverIndex(xs, 99, xScale)).toBe(5);
  });
});

describe("ChartOverlay", () => {
  it("reports the hovered index on pointer move", () => {
    const onHover = vi.fn();
    const { container } = render(<ChartOverlay xs={xs} xScale={xScale} onHover={onHover} />);
    const layer = container.querySelector("[data-chart-overlay]") as HTMLElement;
    layer.dispatchEvent(new MouseEvent("pointermove", { bubbles: true, clientX: 50 }));
    expect(onHover).toHaveBeenCalledWith(2);
  });
});
