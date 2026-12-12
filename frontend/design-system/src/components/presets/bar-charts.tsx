import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { categorical } from "./prepare";

export type BarChartsProps = ChartPresetProps;

/** Bar chart preset: one labelled bar per value, described with the real figures. */
export const BarCharts = createChartPreset({
  type: "bar",
  component: "bar-charts",
  label: "Bar charts",
  prepare: categorical("Bar chart"),
});
