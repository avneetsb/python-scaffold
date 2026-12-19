import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AreaCharts } from "./area-charts";
import { BarCharts } from "./bar-charts";
import { BoxPlots } from "./box-plots";
import { BulletGraphs } from "./bullet-graphs";
import { ColumnCharts } from "./column-charts";
import { DepthCharts } from "./depth-charts";
import { DonutCharts } from "./donut-charts";
import { FunnelCharts } from "./funnel-charts";
import { GaugeCharts } from "./gauge-charts";
import { Heatmaps } from "./heatmaps";
import { Histograms } from "./histograms";
import { LineCharts } from "./line-charts";
import { PieCharts } from "./pie-charts";
import { RadarCharts } from "./radar-charts";
import { Sparklines } from "./sparklines";
import { SunburstCharts } from "./sunburst-charts";
import { Treemaps } from "./treemaps";
import { ViolinPlots } from "./violin-plots";
import { WaterfallCharts } from "./waterfall-charts";

// Every chart preset built on createChartPreset (ADR-0014, tranche 3): its rendered output must change when
// its values change. This is the input-dependence check the task contract asks for, not only a render check.

const charts: Array<
  [string, (props: { values?: readonly number[]; labels?: readonly string[] }) => JSX.Element]
> = [
  ["AreaCharts", AreaCharts],
  ["BarCharts", BarCharts],
  ["BoxPlots", BoxPlots],
  ["BulletGraphs", BulletGraphs],
  ["ColumnCharts", ColumnCharts],
  ["DepthCharts", DepthCharts],
  ["DonutCharts", DonutCharts],
  ["FunnelCharts", FunnelCharts],
  ["GaugeCharts", GaugeCharts],
  ["Heatmaps", Heatmaps],
  ["Histograms", Histograms],
  ["LineCharts", LineCharts],
  ["PieCharts", PieCharts],
  ["RadarCharts", RadarCharts],
  ["Sparklines", Sparklines],
  ["SunburstCharts", SunburstCharts],
  ["Treemaps", Treemaps],
  ["ViolinPlots", ViolinPlots],
  ["WaterfallCharts", WaterfallCharts],
];

const labels = ["A", "B", "C"];
const first = [1, 2, 3];
const second = [9, 1, 4];

describe("chart presets depend on their input", () => {
  for (const [name, Chart] of charts) {
    it(`${name} renders different output for different values`, () => {
      const a = render(<Chart values={first} labels={labels} />).container.innerHTML;
      const b = render(<Chart values={second} labels={labels} />).container.innerHTML;
      expect(a).not.toBe(b);
    });
  }
});
