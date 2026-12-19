import { COLOR_BLACK } from "../../tokens/colors";
import { describe, expect, it } from "vitest";
import { drawSeries, type SeriesContext } from "./chart-canvas";
import type { LinearScale } from "./chart-geometry";
import { COLOR_BRAND_500 } from "../../tokens/colors";

function recorder(): SeriesContext & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    strokeStyle: "",
    lineWidth: 0,
    beginPath: () => calls.push("beginPath"),
    moveTo: (x, y) => calls.push(`moveTo ${x} ${y}`),
    lineTo: (x, y) => calls.push(`lineTo ${x} ${y}`),
    stroke: () => calls.push("stroke"),
  };
}

const xs: LinearScale = { domainMin: 0, domainMax: 10, rangeMin: 0, rangeMax: 100 };
const ys: LinearScale = { domainMin: 0, domainMax: 10, rangeMin: 100, rangeMax: 0 };

describe("drawSeries", () => {
  it("moves to the first point and draws lines to the rest, on the half-pixel grid", () => {
    const ctx = recorder();
    const n = drawSeries(
      ctx,
      [
        { x: 0, y: 0 },
        { x: 5, y: 10 },
      ],
      xs,
      ys,
      COLOR_BRAND_500,
    );
    expect(n).toBe(2);
    expect(ctx.calls).toEqual(["beginPath", "moveTo 0.5 100.5", "lineTo 50.5 0.5", "stroke"]);
    expect(ctx.strokeStyle).toBe(COLOR_BRAND_500);
    expect(ctx.lineWidth).toBe(1);
  });

  it("draws nothing for an empty series", () => {
    const ctx = recorder();
    expect(drawSeries(ctx, [], xs, ys, COLOR_BLACK)).toBe(0);
    expect(ctx.calls).toEqual([]);
  });
});
