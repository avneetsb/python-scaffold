import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { categorical } from "./prepare";

export type AreaChartsProps = FramedChartProps;

/** Area chart preset: values in order, filled below the line, described with the real figures. */
export const AreaCharts = createFramedChartPreset({
  type: "area",
  component: "area-charts",
  label: "Area charts",
  prepare: categorical("Area chart"),
});
