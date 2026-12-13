import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { boxPlot } from "./prepare-charts";

export type BoxPlotsProps = FramedChartProps;

/** Box plot preset: the values are summarised as min, quartiles, median and max before drawing. */
export const BoxPlots = createFramedChartPreset({
  type: "boxPlot",
  component: "box-plots",
  label: "Box plots",
  prepare: boxPlot,
});
