import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { categorical } from "./prepare";

export type LineChartsProps = ChartPresetProps;

/** Line chart preset: values in order, described with the real figures. */
export const LineCharts = createChartPreset({
  type: "line",
  component: "line-charts",
  label: "Line charts",
  prepare: categorical("Line chart"),
});
