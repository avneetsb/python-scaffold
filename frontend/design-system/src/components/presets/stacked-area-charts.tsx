import { createFramedSeriesPreset, type FramedSeriesProps } from "./chart-factory";
import { stacked } from "./prepare";

export type StackedAreaChartsProps = FramedSeriesProps;

/** Stacked area preset: series layered on each other; the description names the largest combined point. */
export const StackedAreaCharts = createFramedSeriesPreset({
  type: "stackedArea",
  component: "stacked-area-charts",
  label: "Stacked area charts",
  prepare: stacked("Stacked area chart"),
});
