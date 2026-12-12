import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { categorical } from "./prepare";

export type AreaChartsProps = ChartPresetProps;

/** Area chart preset: values in order, filled below the line, described with the real figures. */
export const AreaCharts = createChartPreset({
  type: "area",
  component: "area-charts",
  label: "Area charts",
  prepare: categorical("Area chart"),
});
