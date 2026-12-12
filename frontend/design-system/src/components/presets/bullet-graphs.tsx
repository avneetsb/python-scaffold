import { createChartPreset, type ChartPresetProps } from "./chart-preset";
import { bulletMeasures } from "./prepare-charts";

export type BulletGraphsProps = ChartPresetProps;

/** Bullet graph preset: one marker per measure; the description names the range and largest measure. */
export const BulletGraphs = createChartPreset({
  type: "bullet",
  component: "bullet-graphs",
  label: "Bullet graphs",
  prepare: bulletMeasures,
});
