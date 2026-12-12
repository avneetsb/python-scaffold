import { createMultiSeriesPreset, type MultiSeriesPresetProps } from "./multi-series";
import { multiSeries } from "./prepare";

export type MultiLineChartsProps = MultiSeriesPresetProps;

/** Multi-line preset: one line per series; the description names the series with the largest total. */
export const MultiLineCharts = createMultiSeriesPreset({
  type: "multiLine",
  component: "multi-line-charts",
  label: "Multi-line charts",
  prepare: multiSeries("Multi-line chart"),
});
