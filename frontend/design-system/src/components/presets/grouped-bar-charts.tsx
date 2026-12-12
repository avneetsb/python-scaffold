import { createMultiSeriesPreset, type MultiSeriesPresetProps } from "./multi-series";
import { multiSeries } from "./prepare";

export type GroupedBarChartsProps = MultiSeriesPresetProps;

/**
 * Grouped bar preset: one bar per series at each point, drawn side by side. The description names the
 * series count and the largest single total, so a reader gets the summary without the picture.
 */
export const GroupedBarCharts = createMultiSeriesPreset({
  type: "groupedBar",
  component: "grouped-bar-charts",
  label: "Grouped bar charts",
  prepare: multiSeries("Grouped bar chart"),
});
