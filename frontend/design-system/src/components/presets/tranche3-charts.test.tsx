import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { boxStats, waterfallTotals } from "../kernels/chart-contracts";
import { BoxPlots } from "./box-plots";
import { RadarCharts } from "./radar-charts";
import { WaterfallCharts } from "./waterfall-charts";

// Tranche 3 renderer-backed charts (ADR-0014): exact contract output, and output that depends on input.

function svgLabel(ui: React.ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

describe("boxStats (exact quartiles, type-7 interpolation)", () => {
  it("summarises an odd-length list exactly", () => {
    expect(boxStats([1, 2, 3, 4, 5])).toEqual({ min: 1, q1: 2, median: 3, q3: 4, max: 5 });
  });

  it("interpolates between values for an even-length list", () => {
    expect(boxStats([1, 2, 3, 4])).toEqual({ min: 1, q1: 1.75, median: 2.5, q3: 3.25, max: 4 });
  });

  it("returns zeros for no data", () => {
    expect(boxStats([])).toEqual({ min: 0, q1: 0, median: 0, q3: 0, max: 0 });
  });
});

describe("waterfallTotals", () => {
  it("accumulates running totals, net change and the largest step", () => {
    expect(waterfallTotals([5, -2, 3])).toEqual({ running: [5, 3, 6], net: 6, largestIndex: 0 });
  });
});

describe("BoxPlots", () => {
  it("describes the summary of its values", () => {
    expect(svgLabel(<BoxPlots values={[1, 2, 3, 4, 5]} />)).toContain(
      "Box plot of 5 values: median 3, middle half 2 to 4, range 1 to 5.",
    );
  });

  it("depends on its input", () => {
    expect(svgLabel(<BoxPlots values={[1, 2, 3]} />)).not.toBe(
      svgLabel(<BoxPlots values={[1, 2, 30]} />),
    );
  });
});

describe("WaterfallCharts", () => {
  it("names the net change and the largest step", () => {
    expect(
      svgLabel(<WaterfallCharts values={[5, -2, 3]} labels={["Start", "Cost", "Gain"]} />),
    ).toContain("Waterfall of 3 steps: net change 6; largest step 5 at Start.");
  });
});

describe("RadarCharts", () => {
  it("names its largest axis", () => {
    expect(
      svgLabel(<RadarCharts values={[3, 8, 5]} labels={["Speed", "Power", "Range"]} />),
    ).toContain("Radar chart of 3 values: total 16, largest 8 at Power.");
  });
});
