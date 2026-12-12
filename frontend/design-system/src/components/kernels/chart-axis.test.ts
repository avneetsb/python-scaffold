import { describe, expect, it } from "vitest";
import { niceStep, niceTicks } from "./chart-axis";

describe("niceStep", () => {
  it("rounds the raw step up to 1, 2, 5 or 10 times a power of ten", () => {
    expect(niceStep(2.5)).toBe(5);
    expect(niceStep(0.25)).toBe(0.5);
    expect(niceStep(25)).toBe(50);
    expect(niceStep(0.1)).toBe(0.1);
  });

  it("rejects a non-positive raw step", () => {
    expect(() => niceStep(0)).toThrow();
  });
});

describe("niceTicks", () => {
  it("0 to 10 in five intervals gives even steps of 2", () => {
    expect(niceTicks(0, 10, 5)).toEqual([0, 2, 4, 6, 8, 10]);
  });

  it("0 to 1 in four intervals gives 0, 0.5, 1", () => {
    expect(niceTicks(0, 1, 4)).toEqual([0, 0.5, 1]);
  });

  it("0 to 100 in five intervals gives steps of 20", () => {
    expect(niceTicks(0, 100, 5)).toEqual([0, 20, 40, 60, 80, 100]);
  });

  it("a range that starts off a step begins at the first round value inside it", () => {
    expect(niceTicks(3, 13, 5)).toEqual([4, 6, 8, 10, 12]);
  });

  it("a zero-width range gives its single value", () => {
    expect(niceTicks(3, 3, 5)).toEqual([3]);
  });
});
