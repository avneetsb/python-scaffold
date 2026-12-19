import { createFramedSeriesPreset, type FramedSeriesProps } from "./chart-factory";
import { multiSeries } from "./prepare";

export type MultiLineChartsProps = FramedSeriesProps;

/** Multi-line preset: one line per series; the description names the series with the largest total. */
export const MultiLineCharts = createFramedSeriesPreset({
  type: "multiLine",
  component: "multi-line-charts",
  label: "Multi-line charts",
  prepare: multiSeries("Multi-line chart"),
});
