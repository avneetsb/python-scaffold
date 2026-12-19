import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { violinSummary } from "./prepare-charts";

export type ViolinPlotsProps = FramedChartProps;

/** Violin plot preset: summarised as median and range before drawing. */
export const ViolinPlots = createFramedChartPreset({
  type: "violin",
  component: "violin-plots",
  label: "Violin plots",
  prepare: violinSummary,
});
