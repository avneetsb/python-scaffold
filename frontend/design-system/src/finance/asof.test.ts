import { describe, expect, it } from "vitest";
import { revisionsAsOf, valueAsOf, type Observation } from "./asof";

// 2026Q3 is first known as 100 at t=1000, then revised to 120 at t=2000.
// 2026Q4 is first known as 90 at t=3000.
const obs: Observation[] = [
  { period: "2026Q3", valueMinor: 100n, knownAtMs: 1000 },
  { period: "2026Q3", valueMinor: 120n, knownAtMs: 2000 },
  { period: "2026Q4", valueMinor: 90n, knownAtMs: 3000 },
];

describe("valueAsOf (no look-ahead, latest-known revision wins)", () => {
  it("before the first revision, the original value is what was known", () => {
    expect(valueAsOf(obs, "2026Q3", 1500)?.valueMinor).toBe(100n);
  });

  it("after the revision, the revised value is what was known", () => {
    expect(valueAsOf(obs, "2026Q3", 2500)?.valueMinor).toBe(120n);
  });

  it("before the first publication nothing is known", () => {
    expect(valueAsOf(obs, "2026Q3", 999)).toBeNull();
  });

  it("a value published at 3000 is not visible at 2500 (no look-ahead)", () => {
    expect(valueAsOf(obs, "2026Q4", 2500)).toBeNull();
  });

  it("a value is visible at the exact moment it becomes known", () => {
    expect(valueAsOf(obs, "2026Q4", 3000)?.valueMinor).toBe(90n);
  });

  it("an unknown period returns null", () => {
    expect(valueAsOf(obs, "2027Q1", 9999)).toBeNull();
  });
});

describe("revisionsAsOf (history known at time t, oldest first)", () => {
  it("at 2500 both revisions of 2026Q3 are known, oldest first", () => {
    expect(revisionsAsOf(obs, "2026Q3", 2500).map((o) => o.valueMinor)).toEqual([100n, 120n]);
  });

  it("at 1500 only the original is known", () => {
    expect(revisionsAsOf(obs, "2026Q3", 1500).map((o) => o.valueMinor)).toEqual([100n]);
  });
});
