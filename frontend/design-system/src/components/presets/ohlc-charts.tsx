import { Chart } from "../kernels/charts";
import { DsSurface, type DsSurfaceProps } from "../surface";
import { ohlcRows, type OhlcRow } from "./prepare-charts";

export interface OHLCChartsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** One row per period: open, high, low, close. Invalid rows are rejected and counted. */
  rows?: readonly OhlcRow[];
  labels?: readonly string[];
  title?: string;
}

/** OHLC preset: rows are validated before drawing; the description reports the net move and rejects. */
export function OHLCCharts({ rows = [], labels = [], title, ...surface }: OHLCChartsProps) {
  const prepared = ohlcRows(rows, labels);
  return (
    <DsSurface component="ohlc-charts" label={title ?? "OHLC charts"} {...surface}>
      {prepared.data.length === 0 ? (
        <p className="ds-surface__empty">No data to chart.</p>
      ) : (
        <Chart type="ohlc" data={prepared.data} title={title} description={prepared.description} />
      )}
    </DsSurface>
  );
}
