import { Chart, type ChartType } from "../kernels/charts";
import { ChartFrame, type ChartStateProps } from "../chart-frame";
import type { ChartPresetProps, PreparedChart } from "./chart-preset";
import type { MultiSeriesPresetProps, PreparedSeries, SeriesInput } from "./multi-series";

// Factories for the chart family: each preset supplies a kernel type and a data contract (`prepare`);
// the shared ChartFrame supplies the region, the container query and the loading, error and empty states.

export type FramedChartProps = ChartPresetProps & ChartStateProps;

export interface FramedChartSpec {
  /** Kernel chart type drawn for this preset. */
  type: ChartType;
  /** Kebab-case component id: data-component, container name and style scope. */
  component: string;
  /** Default heading when no title is given. */
  label: string;
  /** The data contract: turns values and labels into kernel points and an honest description. */
  prepare: (values: readonly number[], labels: readonly string[]) => PreparedChart;
}

/** Builds a single-series chart preset inside the shared frame. */
export function createFramedChartPreset(spec: FramedChartSpec) {
  function FramedChart({
    values = [],
    labels = [],
    title,
    loading,
    error,
    ...surface
  }: FramedChartProps) {
    const prepared = spec.prepare(values, labels);
    return (
      <ChartFrame
        component={spec.component}
        label={title ?? spec.label}
        empty={prepared.data.length === 0}
        loading={loading}
        error={error}
        {...surface}
      >
        <Chart
          type={spec.type}
          data={prepared.data}
          title={title}
          description={prepared.description}
        />
      </ChartFrame>
    );
  }
  FramedChart.displayName = spec.component;
  return FramedChart;
}

export type FramedSeriesProps = MultiSeriesPresetProps & ChartStateProps;

export interface FramedSeriesSpec {
  type: ChartType;
  component: string;
  label: string;
  prepare: (series: readonly SeriesInput[], labels: readonly string[]) => PreparedSeries;
}

/** Builds a multi-series chart preset inside the shared frame. */
export function createFramedSeriesPreset(spec: FramedSeriesSpec) {
  function FramedSeries({
    series = [],
    labels = [],
    title,
    loading,
    error,
    ...surface
  }: FramedSeriesProps) {
    const prepared = spec.prepare(series, labels);
    return (
      <ChartFrame
        component={spec.component}
        label={title ?? spec.label}
        empty={prepared.series.length === 0}
        loading={loading}
        error={error}
        {...surface}
      >
        <Chart
          type={spec.type}
          series={prepared.series}
          title={title}
          description={prepared.description}
        />
      </ChartFrame>
    );
  }
  FramedSeries.displayName = spec.component;
  return FramedSeries;
}
