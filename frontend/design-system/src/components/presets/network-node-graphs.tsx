import { ChartFrame, type ChartStateProps } from "../chart-frame";
import { type DsSurfaceProps } from "../surface";

/** A directed link between two named nodes. */
export interface NetworkEdge {
  from: string;
  to: string;
}

export interface NetworkNodeGraphsProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  edges?: readonly NetworkEdge[];
  title?: string;
}

export interface NetworkSummary {
  nodeCount: number;
  edgeCount: number;
  /** Node with the most links (in or out); ties go to the node that appears first. */
  mostConnected: { node: string; degree: number } | null;
  nodes: string[];
}

/**
 * Pure network contract: drops self-links and duplicate edges, then reports node and edge counts and the
 * most-connected node. Node order is the order each name first appears.
 */
export function networkSummary(edges: readonly NetworkEdge[]): NetworkSummary {
  const seen = new Set<string>();
  const unique: NetworkEdge[] = [];
  for (const e of edges) {
    if (!e.from || !e.to || e.from === e.to) continue;
    const key = `${e.from}\u0000${e.to}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(e);
  }
  const nodes: string[] = [];
  const degree = new Map<string, number>();
  for (const e of unique) {
    for (const n of [e.from, e.to]) {
      if (!degree.has(n)) {
        degree.set(n, 0);
        nodes.push(n);
      }
      degree.set(n, (degree.get(n) ?? 0) + 1);
    }
  }
  let mostConnected: NetworkSummary["mostConnected"] = null;
  for (const n of nodes) {
    const d = degree.get(n) ?? 0;
    if (!mostConnected || d > mostConnected.degree) mostConnected = { node: n, degree: d };
  }
  return { nodeCount: nodes.length, edgeCount: unique.length, mostConnected, nodes };
}

/**
 * Network graph: nodes on a circle, one line per unique link. The accessible description comes from the
 * same summary the drawing uses.
 */
export function NetworkNodeGraphs({
  edges = [],
  title,
  loading,
  error,
  ...surface
}: NetworkNodeGraphsProps) {
  const summary = networkSummary(edges);
  const label = title ?? "Network node graphs";
  if (summary.nodeCount === 0 || !summary.mostConnected) {
    return (
      <ChartFrame
        component="network-node-graphs"
        label={label}
        empty
        loading={loading}
        error={error}
        {...surface}
      />
    );
  }
  const width = 320;
  const height = 220;
  const cx = width / 2;
  const cy = height / 2;
  const r = Math.min(width, height) * 0.38;
  const pos = new Map(
    summary.nodes.map((n, i) => {
      const a = (2 * Math.PI * i) / summary.nodes.length - Math.PI / 2;
      return [n, { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }] as const;
    }),
  );
  const description = `Network of ${summary.nodeCount} nodes and ${summary.edgeCount} links; most connected is ${summary.mostConnected.node} with ${summary.mostConnected.degree} links.`;
  return (
    <ChartFrame
      component="network-node-graphs"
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
        {edges
          .filter((e) => e.from && e.to && e.from !== e.to)
          .map((e, i) => {
            const a = pos.get(e.from);
            const b = pos.get(e.to);
            if (!a || !b) return null;
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="currentColor"
                opacity={0.4}
              />
            );
          })}
        {summary.nodes.map((n) => {
          const p = pos.get(n);
          if (!p) return null;
          return (
            <g key={n}>
              <circle cx={p.x} cy={p.y} r={6} fill="currentColor" />
              <text x={p.x} y={p.y - 9} textAnchor="middle" fontSize={10}>
                {n}
              </text>
            </g>
          );
        })}
      </svg>
    </ChartFrame>
  );
}
