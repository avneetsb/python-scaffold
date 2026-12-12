import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { gauge } from "./prepare";

export type GaugeChartsProps = ChartPresetProps;

/** Gauge preset: the first value is a reading, clamped and shown as a percentage of 0 to 100. */
export const GaugeCharts = createChartPreset({
  type: "gauge",
  component: "gauge-charts",
  label: "Gauge charts",
  prepare: (values) => gauge(values),
});
