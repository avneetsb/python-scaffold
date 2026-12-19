import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { categorical } from "./prepare";

export type LineChartsProps = FramedChartProps;

/** Line chart preset: values in order, described with the real figures. */
export const LineCharts = createFramedChartPreset({
  type: "line",
  component: "line-charts",
  label: "Line charts",
  prepare: categorical("Line chart"),
});
