import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { waterfall } from "./prepare-charts";

export type WaterfallChartsProps = ChartPresetProps;

/** Waterfall preset: signed steps; the description gives the net change and the largest step. */
export const WaterfallCharts = createChartPreset({
  type: "waterfall",
  component: "waterfall-charts",
  label: "Waterfall charts",
  prepare: waterfall,
});
