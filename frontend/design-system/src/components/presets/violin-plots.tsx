import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { violinSummary } from "./prepare-charts";

export type ViolinPlotsProps = ChartPresetProps;

/** Violin plot preset: summarised as median and range before drawing. */
export const ViolinPlots = createChartPreset({
  type: "violin",
  component: "violin-plots",
  label: "Violin plots",
  prepare: violinSummary,
});
