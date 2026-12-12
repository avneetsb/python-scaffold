import { describe, expect, it } from "vitest";
import {
  DEFAULT_FRAME_BUDGET_MS,
  benchChart,
  frameBudgetGate,
  makeSeries,
} from "./bench-chart.mjs";
import { drawSeries } from "../kernels/chart-canvas";

interface Rec {
  calls: string[];
  strokeStyle: string;
  lineWidth: number;
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  stroke(): void;
}

function recorder(): Rec {
  const calls: string[] = [];
  return {
    calls,
    strokeStyle: "",
    lineWidth: 0,
    beginPath: () => calls.push("beginPath"),
    moveTo: () => calls.push("moveTo"),
    lineTo: () => calls.push("lineTo"),
    stroke: () => calls.push("stroke"),
  };
}

describe("bench-chart", () => {
  it("builds a deterministic series of the requested size", () => {
    const a = makeSeries(1000);
    const b = makeSeries(1000);
    expect(a.points).toHaveLength(1000);
    expect(a.points[10]).toEqual(b.points[10]);
    expect(a.xScale.domainMax).toBe(999);
  });

  it("runs the real drawSeries over 100k points and reports pixels", () => {
    const ctx = recorder();
    const result = benchChart({ draw: drawSeries, ctx, n: 100000, runs: 3 });
    expect(result.n).toBe(100000);
    expect(result.pixels).toBe(100000);
    expect(result.medianMs).toBeGreaterThanOrEqual(0);
    expect(result.maxMs).toBeGreaterThanOrEqual(result.medianMs);
    expect(ctx.calls.filter((c) => c === "lineTo")).toHaveLength(3 * 99999);
  });

  it("rejects bad arguments", () => {
    const ctx = recorder();
    expect(() => benchChart({ draw: 1 as unknown as () => number, ctx, n: 10 })).toThrow(TypeError);
    expect(() => benchChart({ draw: drawSeries, ctx, n: 0 })).toThrow(RangeError);
    expect(() => benchChart({ draw: drawSeries, ctx, n: 10, runs: 0 })).toThrow(RangeError);
  });

  it("gates on the median against the 60 fps budget", () => {
    expect(DEFAULT_FRAME_BUDGET_MS).toBe(16.7);
    expect(frameBudgetGate({ medianMs: 5 }).pass).toBe(true);
    expect(frameBudgetGate({ medianMs: 20 }).pass).toBe(false);
    expect(frameBudgetGate({ medianMs: 20 }, 25).pass).toBe(true);
    expect(() => frameBudgetGate({} as { medianMs: number })).toThrow(TypeError);
  });
});
