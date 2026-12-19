import { createFramedChartPreset, type FramedChartProps } from "./chart-factory";
import { bulletMeasures } from "./prepare-charts";

export type BulletGraphsProps = FramedChartProps;

/** Bullet graph preset: one marker per measure; the description names the range and largest measure. */
export const BulletGraphs = createFramedChartPreset({
  type: "bullet",
  component: "bullet-graphs",
  label: "Bullet graphs",
  prepare: bulletMeasures,
});
