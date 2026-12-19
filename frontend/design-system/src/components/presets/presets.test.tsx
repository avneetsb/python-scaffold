import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";

import { AreaCharts } from "./area-charts";
import { BarCharts } from "./bar-charts";
import { ColumnCharts } from "./column-charts";
import { DonutCharts } from "./donut-charts";
import { FunnelCharts } from "./funnel-charts";
import { GaugeCharts } from "./gauge-charts";
import { Histograms } from "./histograms";
import { LineCharts } from "./line-charts";
import { PieCharts } from "./pie-charts";
import { funnel, gauge, histogram, shares } from "./prepare";

/** The kernel SVG for a rendered preset: its accessible name carries the description. */
function svgLabel(ui: ReactElement): string | null {
  const { container } = render(ui);
  return container.querySelector("svg")?.getAttribute("aria-label") ?? null;
}

const SERIES_PRESETS = [
  ["BarCharts", BarCharts, "bar-charts"],
  ["ColumnCharts", ColumnCharts, "column-charts"],
  ["LineCharts", LineCharts, "line-charts"],
  ["AreaCharts", AreaCharts, "area-charts"],
] as const;

describe("categorical presets", () => {
  for (const [name, Preset, component] of SERIES_PRESETS) {
    it(`${name} draws the input and describes its real figures`, () => {
      const { container } = render(<Preset values={[3, 9, 4]} labels={["Jan", "Feb", "Mar"]} />);
      expect(container.querySelector(`.ds-surface--${component}`)).not.toBeNull();
      const aria = container.querySelector("svg")?.getAttribute("aria-label");
      expect(aria).toContain("of 3 values: total 16, largest 9 at Feb.");
    });

    it(`${name} output depends on its input`, () => {
      expect(svgLabel(<Preset values={[3, 9, 4]} />)).not.toBe(
        svgLabel(<Preset values={[30, 1]} />),
      );
    });

    it(`${name} states the empty case instead of drawing an empty frame`, () => {
      const { container } = render(<Preset />);
      expect(container.querySelector(".ds-surface__empty")?.textContent).toBe("No data to chart.");
      expect(container.querySelector("svg")).toBeNull();
    });
  }
});

describe("share presets", () => {
  it("PieCharts names the largest slice with its percentage of the whole", () => {
    expect(svgLabel(<PieCharts values={[1, 3]} labels={["Cash", "Cards"]} />)).toContain(
      "Pie chart of 2 slices, total 4; largest is Cards at 75%.",
    );
  });

  it("DonutCharts depends on its input", () => {
    expect(svgLabel(<DonutCharts values={[1, 1]} />)).not.toBe(
      svgLabel(<DonutCharts values={[9, 1]} />),
    );
  });
});

describe("histogram preset", () => {
  it("bins the raw values before drawing", () => {
    expect(svgLabel(<Histograms values={[0, 1, 2, 9, 10]} />)).toContain(
      "Histogram of 5 values in 5 bins; the fullest bin holds 2.",
    );
  });

  it("depends on its input", () => {
    expect(svgLabel(<Histograms values={[0, 1, 2]} />)).not.toBe(
      svgLabel(<Histograms values={[0, 0, 0, 10]} />),
    );
  });
});

describe("gauge preset", () => {
  it("shows the first reading as a percentage of 0 to 100", () => {
    expect(svgLabel(<GaugeCharts values={[42]} />)).toContain(
      "Gauge reading 42% of the 0 to 100 range.",
    );
  });

  it("clamps an out-of-range reading", () => {
    expect(svgLabel(<GaugeCharts values={[250]} />)).toContain("Gauge reading 100%");
  });
});

describe("funnel preset", () => {
  it("names each stage's share of the first and of the previous stage", () => {
    expect(svgLabel(<FunnelCharts values={[200, 100]} labels={["Visit", "Buy"]} />)).toContain(
      "Funnel of 2 stages: Visit 100% of first, 100% of previous; Buy 50% of first, 50% of previous.",
    );
  });
});

describe("pure prepare contracts", () => {
  it("shares reports no data for an empty input", () => {
    expect(shares("Pie chart")([], [])).toEqual({
      data: [],
      description: "Pie chart with no data.",
    });
  });

  it("histogram reports no data for an empty input", () => {
    expect(histogram([])).toEqual({ data: [], description: "Histogram with no data." });
  });

  it("gauge reports no reading for an empty input", () => {
    expect(gauge([])).toEqual({ data: [], description: "Gauge with no reading." });
  });

  it("funnel reports no stages for an empty input", () => {
    expect(funnel([], [])).toEqual({ data: [], description: "Funnel with no stages." });
  });
});
