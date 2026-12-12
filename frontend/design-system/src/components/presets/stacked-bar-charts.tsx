import { createMultiSeriesPreset, type MultiSeriesPresetProps } from "./multi-series";
import { stacked } from "./prepare";

export type StackedBarChartsProps = MultiSeriesPresetProps;

/** Stacked bar preset: bars stacked per point; the description names the largest combined point. */
export const StackedBarCharts = createMultiSeriesPreset({
  type: "stackedBar",
  component: "stacked-bar-charts",
  label: "Stacked bar charts",
  prepare: stacked("Stacked bar chart"),
});
