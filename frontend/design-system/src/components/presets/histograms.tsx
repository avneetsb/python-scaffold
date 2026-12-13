import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { histogram } from "./prepare";

export type HistogramsProps = FramedChartProps;

/** Histogram preset: raw values are binned by the data contract before drawing. */
export const Histograms = createFramedChartPreset({
  type: "histogram",
  component: "histograms",
  label: "Histograms",
  prepare: (values) => histogram(values),
});
