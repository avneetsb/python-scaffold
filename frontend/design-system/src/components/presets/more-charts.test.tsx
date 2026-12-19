import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BulletGraphs } from "./bullet-graphs";
import { DepthCharts } from "./depth-charts";
import { ViolinPlots } from "./violin-plots";
import { bulletMeasures, depthCumulative, violinSummary } from "./prepare-charts";

function svgLabel(ui: React.ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

describe("contracts", () => {
  it("bullet names its range and largest measure", () => {
    expect(bulletMeasures([3, 9, 5], ["a", "b", "c"]).description).toBe(
      "Bullet graph of 3 measures from 3 to 9; largest is 9 at b.",
    );
  });

  it("violin reports the median and range of its values", () => {
    expect(violinSummary([1, 2, 3, 4, 5], []).description).toBe(
      "Violin plot of 5 values: median 3, range 1 to 5.",
    );
  });

  it("depth accumulates the levels", () => {
    expect(depthCumulative([2, 3, 5], []).description).toBe(
      "Depth chart of 3 levels: cumulative depth 10 at the last level.",
    );
  });
});

describe("presets", () => {
  it("render the described figures", () => {
    expect(svgLabel(<BulletGraphs values={[3, 9]} labels={["x", "y"]} />)).toContain("from 3 to 9");
    expect(svgLabel(<ViolinPlots values={[1, 2, 3]} />)).toContain("median 2");
    expect(svgLabel(<DepthCharts values={[1, 1]} />)).toContain("cumulative depth 2");
  });

  it("depend on their input", () => {
    expect(svgLabel(<DepthCharts values={[1, 1]} />)).not.toBe(
      svgLabel(<DepthCharts values={[1, 9]} />),
    );
  });

  it("state the empty case", () => {
    expect(depthCumulative([], []).description).toBe("Depth chart with no data.");
  });
});
