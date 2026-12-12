import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { proportions } from "./prepare-charts";

export type SunburstChartsProps = ChartPresetProps;

/** Sunburst preset: rings sized by absolute value; the description names the largest share. */
export const SunburstCharts = createChartPreset({
  type: "sunburst",
  component: "sunburst-charts",
  label: "Sunburst charts",
  prepare: proportions("Sunburst"),
});
