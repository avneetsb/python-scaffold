import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { histogram } from "./prepare";

export type HistogramsProps = ChartPresetProps;

/** Histogram preset: raw values are binned by the data contract before drawing. */
export const Histograms = createChartPreset({
  type: "histogram",
  component: "histograms",
  label: "Histograms",
  prepare: (values) => histogram(values),
});
