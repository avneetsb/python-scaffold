import { createFramedSeriesPreset, type FramedSeriesProps } from "./chart-factory";
import { stacked } from "./prepare";

export type StackedBarChartsProps = FramedSeriesProps;

/** Stacked bar preset: bars stacked per point; the description names the largest combined point. */
export const StackedBarCharts = createFramedSeriesPreset({
  type: "stackedBar",
  component: "stacked-bar-charts",
  label: "Stacked bar charts",
  prepare: stacked("Stacked bar chart"),
});
