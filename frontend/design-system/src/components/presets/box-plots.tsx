import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { boxPlot } from "./prepare-charts";

export type BoxPlotsProps = ChartPresetProps;

/** Box plot preset: the values are summarised as min, quartiles, median and max before drawing. */
export const BoxPlots = createChartPreset({
  type: "boxPlot",
  component: "box-plots",
  label: "Box plots",
  prepare: boxPlot,
});
