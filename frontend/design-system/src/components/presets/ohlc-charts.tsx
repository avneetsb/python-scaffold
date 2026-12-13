import { ChartFrame, type ChartStateProps } from "../chart-frame";
import { Chart } from "../kernels/charts";
import type { DsSurfaceProps } from "../surface";
import { ohlcRows, type OhlcRow } from "./prepare-charts";

export interface OHLCChartsProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  /** One row per period: open, high, low, close. Invalid rows are rejected and counted. */
  rows?: readonly OhlcRow[];
  labels?: readonly string[];
  title?: string;
}

/** OHLC preset: rows are validated before drawing; the description reports the net move and rejects. */
export function OHLCCharts({
  rows = [],
  labels = [],
  title,
  loading,
  error,
  ...surface
}: OHLCChartsProps) {
  const prepared = ohlcRows(rows, labels);
  const invalid =
    prepared.data.length === 0 && prepared.rejected > 0
      ? `All ${prepared.rejected} rows were rejected: high must be at least open and close, and low at most open and close.`
      : undefined;
  return (
    <ChartFrame
      component="ohlc-charts"
      label={title ?? "OHLC charts"}
      empty={prepared.data.length === 0}
      loading={loading}
      error={error ?? invalid}
      {...surface}
    >
      <Chart type="ohlc" data={prepared.data} title={title} description={prepared.description} />
    </ChartFrame>
  );
}
