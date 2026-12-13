import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { categorical } from "./prepare";

export type BarChartsProps = FramedChartProps;

/** Bar chart preset: one labelled bar per value, described with the real figures. */
export const BarCharts = createFramedChartPreset({
  type: "bar",
  component: "bar-charts",
  label: "Bar charts",
  prepare: categorical("Bar chart"),
});
