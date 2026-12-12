import { describe, expect, it } from "vitest";
import { crisp, invert, nearestIndex, scale, type LinearScale } from "./chart-geometry";

const s: LinearScale = { domainMin: 0, domainMax: 10, rangeMin: 0, rangeMax: 100 };

describe("linear scale", () => {
  it("maps the domain midpoint to the range midpoint", () => {
    expect(scale(s, 5)).toBe(50);
  });

  it("invert is the inverse of scale", () => {
    expect(invert(s, 50)).toBe(5);
    expect(invert(s, scale(s, 7.5))).toBeCloseTo(7.5, 12);
  });

  it("a flipped range (y axis) maps larger values to smaller pixels", () => {
    const flipped: LinearScale = { domainMin: 0, domainMax: 10, rangeMin: 200, rangeMax: 0 };
    expect(scale(flipped, 10)).toBe(0);
    expect(scale(flipped, 0)).toBe(200);
  });

  it("a degenerate domain maps to the range start", () => {
    expect(scale({ domainMin: 4, domainMax: 4, rangeMin: 30, rangeMax: 90 }, 4)).toBe(30);
  });
});

describe("nearestIndex", () => {
  const xs = [1, 3, 5, 7];

  it("picks the closest point between two samples", () => {
    expect(nearestIndex(xs, 4.5)).toBe(2);
    expect(nearestIndex(xs, 3.2)).toBe(1);
  });

  it("a tie resolves to the earlier index", () => {
    expect(nearestIndex(xs, 4)).toBe(1);
  });

  it("clamps to the first and last points outside the series", () => {
    expect(nearestIndex(xs, -100)).toBe(0);
    expect(nearestIndex(xs, 100)).toBe(3);
  });

  it("returns -1 for an empty series", () => {
    expect(nearestIndex([], 3)).toBe(-1);
  });
});

describe("crisp", () => {
  it("puts an integer pixel on the half-pixel grid", () => {
    expect(crisp(10)).toBe(10.5);
    expect(crisp(10.2)).toBe(10.5);
  });
});
