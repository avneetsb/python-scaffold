import { ChartFrame, type ChartStateProps } from "../chart-frame";
import { type DsSurfaceProps } from "../surface";

/** A flow of `value` units from one named stage to another. */
export interface SankeyFlow {
  from: string;
  to: string;
  value: number;
}

export interface SankeyDiagramsProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  flows?: readonly SankeyFlow[];
  title?: string;
}

export interface SankeySummary {
  flowCount: number;
  nodeCount: number;
  total: number;
  largest: SankeyFlow | null;
}

/**
 * Pure Sankey contract: keeps flows with a finite, positive value between two different stages, then
 * reports the flow count, stage count, total value and the largest single flow.
 */
export function sankeySummary(flows: readonly SankeyFlow[]): SankeySummary {
  const valid = flows.filter(
    (f) => f.from && f.to && f.from !== f.to && Number.isFinite(f.value) && f.value > 0,
  );
  if (valid.length === 0) return { flowCount: 0, nodeCount: 0, total: 0, largest: null };
  const nodes = new Set(valid.flatMap((f) => [f.from, f.to]));
  const total = valid.reduce((sum, f) => sum + f.value, 0);
  const largest = valid.reduce((best, f) => (f.value > best.value ? f : best));
  return { flowCount: valid.length, nodeCount: nodes.size, total, largest };
}

/**
 * Sankey diagram: stages in two columns (sources left, targets right), one band per flow whose thickness
 * is proportional to its value. The accessible description comes from the same summary.
 */
export function SankeyDiagrams({
  flows = [],
  title,
  loading,
  error,
  ...surface
}: SankeyDiagramsProps) {
  const summary = sankeySummary(flows);
  const label = title ?? "Sankey diagrams";
  if (summary.flowCount === 0 || !summary.largest) {
    return (
      <ChartFrame
        component="sankey-diagrams"
        label={label}
        empty
        loading={loading}
        error={error}
        {...surface}
      />
    );
  }
  const valid = flows.filter(
    (f) => f.from && f.to && f.from !== f.to && Number.isFinite(f.value) && f.value > 0,
  );
  const sources = [...new Set(valid.map((f) => f.from))];
  const targets = [...new Set(valid.map((f) => f.to))];
  const width = 320;
  const height = 200;
  const pad = 12;
  const slot = (names: string[], name: string) =>
    ((names.indexOf(name) + 0.5) / Math.max(names.length, 1)) * (height - 2 * pad) + pad;
  const description = `Sankey diagram of ${summary.flowCount} flows across ${summary.nodeCount} stages; total ${summary.total}; largest flow is ${summary.largest.from} to ${summary.largest.to} at ${summary.largest.value}.`;
  return (
    <ChartFrame
      component="sankey-diagrams"
      label={label}
      empty={false}
      loading={loading}
      error={error}
      {...surface}
    >
      <svg
        role="img"
        aria-label={description}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
      >
        {valid.map((f, i) => (
          <line
            key={i}
            x1={pad + 60}
            y1={slot(sources, f.from)}
            x2={width - pad - 60}
            y2={slot(targets, f.to)}
            stroke="currentColor"
            strokeWidth={Math.max((f.value / summary.total) * 60, 1)}
            opacity={0.35}
          >
            <title>{`${f.from} to ${f.to}: ${f.value}`}</title>
          </line>
        ))}
      </svg>
    </ChartFrame>
  );
}
