import { ChartFrame, type ChartStateProps } from "../chart-frame";
import { type DsSurfaceProps } from "../surface";

/** A transition from one named step to the next. */
export interface FlowTransition {
  from: string;
  to: string;
}

export interface FlowchartsProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  transitions?: readonly FlowTransition[];
  title?: string;
}

export interface FlowSummary {
  stepCount: number;
  transitionCount: number;
  /** Steps nothing flows into. */
  starts: string[];
  /** Steps nothing flows out of. */
  ends: string[];
}

/**
 * Pure flowchart contract: drops self-transitions and duplicates, then reports the step count, the
 * transition count, and the start and end steps (no incoming or no outgoing transition).
 */
export function flowSummary(transitions: readonly FlowTransition[]): FlowSummary {
  const seen = new Set<string>();
  const unique: FlowTransition[] = [];
  for (const t of transitions) {
    if (!t.from || !t.to || t.from === t.to) continue;
    const key = `${t.from}\u0000${t.to}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(t);
  }
  const steps: string[] = [];
  const incoming = new Set<string>();
  const outgoing = new Set<string>();
  for (const t of unique) {
    for (const s of [t.from, t.to]) if (!steps.includes(s)) steps.push(s);
    outgoing.add(t.from);
    incoming.add(t.to);
  }
  return {
    stepCount: steps.length,
    transitionCount: unique.length,
    starts: steps.filter((s) => !incoming.has(s)),
    ends: steps.filter((s) => !outgoing.has(s)),
  };
}

/**
 * Flowchart: steps laid out in a column, one arrow per transition. The accessible description comes from
 * the same summary the drawing uses.
 */
export function Flowcharts({
  transitions = [],
  title,
  loading,
  error,
  ...surface
}: FlowchartsProps) {
  const summary = flowSummary(transitions);
  const label = title ?? "Flowcharts";
  if (summary.stepCount === 0) {
    return (
      <ChartFrame
        component="flowcharts"
        label={label}
        empty
        loading={loading}
        error={error}
        {...surface}
      />
    );
  }
  const valid = transitions.filter((t) => t.from && t.to && t.from !== t.to);
  const steps: string[] = [];
  for (const t of valid) for (const s of [t.from, t.to]) if (!steps.includes(s)) steps.push(s);
  const rowH = 26;
  const height = steps.length * rowH + 8;
  const description = `Flowchart of ${summary.stepCount} steps and ${summary.transitionCount} transitions; starts at ${summary.starts.join(", ") || "none"}; ends at ${summary.ends.join(", ") || "none"}.`;
  return (
    <ChartFrame
      component="flowcharts"
      label={label}
      empty={false}
      loading={loading}
      error={error}
      {...surface}
    >
      <svg
        role="img"
        aria-label={description}
        width={320}
        height={height}
        viewBox={`0 0 320 ${height}`}
      >
        {steps.map((s, i) => (
          <text key={s} x={8} y={i * rowH + 18} fontSize={11}>
            {s}
          </text>
        ))}
        {valid.map((t, i) => {
          const a = steps.indexOf(t.from);
          const b = steps.indexOf(t.to);
          return (
            <line
              key={i}
              x1={160}
              y1={a * rowH + 12}
              x2={160}
              y2={b * rowH + 12}
              stroke="currentColor"
              opacity={0.5}
            >
              <title>{`${t.from} to ${t.to}`}</title>
            </line>
          );
        })}
      </svg>
    </ChartFrame>
  );
}
