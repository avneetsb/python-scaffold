import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { gauge } from "./prepare";

export type GaugeChartsProps = FramedChartProps;

/** Gauge preset: the first value is a reading, clamped and shown as a percentage of 0 to 100. */
export const GaugeCharts = createFramedChartPreset({
  type: "gauge",
  component: "gauge-charts",
  label: "Gauge charts",
  prepare: (values) => gauge(values),
});
