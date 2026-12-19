import type { ChartPoint, ChartType } from "../kernels/charts";
import { Chart } from "../kernels/charts";
import { DsSurface, type DsSurfaceProps } from "../surface";

/** Inputs shared by every chart preset. `values` drives the chart; `labels` names its points. */
export interface ChartPresetProps extends Omit<DsSurfaceProps, "component" | "label"> {
  values?: readonly number[];
  labels?: readonly string[];
  /** Visible title; also part of the accessible name of the chart. */
  title?: string;
}

/** What a preset's contract produces from raw inputs: kernel points plus an accessible description. */
export interface PreparedChart {
  data: ChartPoint[];
  description: string;
}

export interface ChartPresetSpec {
  /** Kernel chart type drawn for this preset. */
  type: ChartType;
  /** Kebab-case component id, set on the surface as data-component. */
  component: string;
  /** Default heading when no title is given. */
  label: string;
  /** The data contract: turns the inputs into kernel points and an honest description. */
  prepare: (values: readonly number[], labels: readonly string[]) => PreparedChart;
}

/**
 * Builds a chart preset component. The preset owns its data contract (`prepare`); this factory owns
 * the shared rendering: the titled surface, the kernel chart, and an explicit empty state, so a chart
 * with no input says so instead of drawing an empty frame.
 */
export function createChartPreset(spec: ChartPresetSpec) {
  function ChartPreset({ values = [], labels = [], title, ...surface }: ChartPresetProps) {
    const prepared = spec.prepare(values, labels);
    return (
      <DsSurface component={spec.component} label={title ?? spec.label} {...surface}>
        {prepared.data.length === 0 ? (
          <p className="ds-surface__empty">No data to chart.</p>
        ) : (
          <Chart
            type={spec.type}
            data={prepared.data}
            title={title}
            description={prepared.description}
          />
        )}
      </DsSurface>
    );
  }
  ChartPreset.displayName = spec.component;
  return ChartPreset;
}
