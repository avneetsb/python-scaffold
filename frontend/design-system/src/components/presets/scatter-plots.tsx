import { Chart } from "../kernels/charts";
import { DsSurface, type DsSurfaceProps } from "../surface";
import { scatterPairs } from "./prepare-charts";

export interface ScatterPlotsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Paired points: x and y for each observation. */
  pairs?: readonly { x: number; y: number }[];
  labels?: readonly string[];
  title?: string;
}

/** Scatter preset: x and y pairs; the description reports the range of each axis. */
export function ScatterPlots({ pairs = [], labels = [], title, ...surface }: ScatterPlotsProps) {
  const prepared = scatterPairs(pairs, labels);
  return (
    <DsSurface component="scatter-plots" label={title ?? "Scatter plots"} {...surface}>
      {prepared.data.length === 0 ? (
        <p className="ds-surface__empty">No data to chart.</p>
      ) : (
        <Chart
          type="scatter"
          data={prepared.data}
          title={title}
          description={prepared.description}
        />
      )}
    </DsSurface>
  );
}
