import { createFramedSeriesPreset, type FramedSeriesProps } from "./chart-factory";
import { multiSeries } from "./prepare";

export type GroupedBarChartsProps = FramedSeriesProps;

/**
 * Grouped bar preset: one bar per series at each point, drawn side by side. The description names the
 * series count and the largest single total, so a reader gets the summary without the picture.
 */
export const GroupedBarCharts = createFramedSeriesPreset({
  type: "groupedBar",
  component: "grouped-bar-charts",
  label: "Grouped bar charts",
  prepare: multiSeries("Grouped bar chart"),
});
