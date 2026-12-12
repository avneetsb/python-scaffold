import { createMultiSeriesPreset, type MultiSeriesPresetProps } from "./multi-series";
import { stacked } from "./prepare";

export type StackedAreaChartsProps = MultiSeriesPresetProps;

/** Stacked area preset: series layered on each other; the description names the largest combined point. */
export const StackedAreaCharts = createMultiSeriesPreset({
  type: "stackedArea",
  component: "stacked-area-charts",
  label: "Stacked area charts",
  prepare: stacked("Stacked area chart"),
});
