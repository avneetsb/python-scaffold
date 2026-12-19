import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { proportions } from "./prepare-charts";

export type SunburstChartsProps = FramedChartProps;

/** Sunburst preset: rings sized by absolute value; the description names the largest share. */
export const SunburstCharts = createFramedChartPreset({
  type: "sunburst",
  component: "sunburst-charts",
  label: "Sunburst charts",
  prepare: proportions("Sunburst"),
});
