import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { waterfall } from "./prepare-charts";

export type WaterfallChartsProps = FramedChartProps;

/** Waterfall preset: signed steps; the description gives the net change and the largest step. */
export const WaterfallCharts = createFramedChartPreset({
  type: "waterfall",
  component: "waterfall-charts",
  label: "Waterfall charts",
  prepare: waterfall,
});
