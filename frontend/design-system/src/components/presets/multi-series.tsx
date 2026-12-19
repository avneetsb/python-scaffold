import type { ChartPoint, ChartType } from "../kernels/charts";
import { Chart } from "../kernels/charts";
import { DsSurface, type DsSurfaceProps } from "../surface";

/** One named series of values, in the order they should be drawn. */
export interface SeriesInput {
  name: string;
  values: readonly number[];
}

export interface MultiSeriesPresetProps extends Omit<DsSurfaceProps, "component" | "label"> {
  series?: readonly SeriesInput[];
  /** Point labels shared by every series (for example months). */
  labels?: readonly string[];
  title?: string;
}

export interface PreparedSeries {
  series: { name: string; data: ChartPoint[] }[];
  description: string;
}

export interface MultiSeriesSpec {
  type: ChartType;
  component: string;
  label: string;
  prepare: (series: readonly SeriesInput[], labels: readonly string[]) => PreparedSeries;
}

/**
 * Builds a multi-series chart preset. As with createChartPreset, the preset's contract (`prepare`)
 * produces the kernel series and the accessible description; this factory renders them in a titled
 * surface with an explicit empty state.
 */
export function createMultiSeriesPreset(spec: MultiSeriesSpec) {
  function MultiSeriesPreset({
    series = [],
    labels = [],
    title,
    ...surface
  }: MultiSeriesPresetProps) {
    const prepared = spec.prepare(series, labels);
    return (
      <DsSurface component={spec.component} label={title ?? spec.label} {...surface}>
        {prepared.series.length === 0 ? (
          <p className="ds-surface__empty">No data to chart.</p>
        ) : (
          <Chart
            type={spec.type}
            series={prepared.series}
            title={title}
            description={prepared.description}
          />
        )}
      </DsSurface>
    );
  }
  MultiSeriesPreset.displayName = spec.component;
  return MultiSeriesPreset;
}
