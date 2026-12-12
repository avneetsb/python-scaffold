import { DsSurface, type DsSurfaceProps } from "../surface";

/** One task on the timeline. Start and end are day numbers; end must not precede start. */
export interface GanttTask {
  label: string;
  start: number;
  end: number;
}

export interface GanttChartsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  tasks?: readonly GanttTask[];
  title?: string;
}

export interface GanttSummary {
  count: number;
  span: { start: number; end: number; length: number } | null;
  longest: GanttTask | null;
}

/**
 * Pure Gantt contract: keeps only tasks with finite days and end on or after start, then reports the
 * overall span (earliest start to latest end), the number of valid tasks and the longest task.
 */
export function ganttSummary(tasks: readonly GanttTask[]): GanttSummary {
  const valid = tasks.filter(
    (t) => Number.isFinite(t.start) && Number.isFinite(t.end) && t.end >= t.start,
  );
  if (valid.length === 0) return { count: 0, span: null, longest: null };
  const start = Math.min(...valid.map((t) => t.start));
  const end = Math.max(...valid.map((t) => t.end));
  const longest = valid.reduce((best, t) => (t.end - t.start > best.end - best.start ? t : best));
  return { count: valid.length, span: { start, end, length: end - start }, longest };
}

/**
 * Gantt chart: one row per valid task, bar placed on the shared day axis. The accessible description
 * comes from the same summary the drawing uses.
 */
export function GanttCharts({ tasks = [], title, ...surface }: GanttChartsProps) {
  const summary = ganttSummary(tasks);
  const label = title ?? "Gantt charts";
  if (summary.count === 0 || !summary.span || !summary.longest) {
    return (
      <DsSurface component="gantt-charts" label={label} {...surface}>
        <p className="ds-surface__empty">No data to chart.</p>
      </DsSurface>
    );
  }
  const valid = tasks.filter(
    (t) => Number.isFinite(t.start) && Number.isFinite(t.end) && t.end >= t.start,
  );
  const { start, length } = summary.span;
  const width = 320;
  const rowH = 22;
  const labelW = 90;
  const height = valid.length * rowH + 8;
  const scale = (v: number) => labelW + ((v - start) / (length || 1)) * (width - labelW - 8);
  const description = `Gantt chart of ${summary.count} tasks over ${summary.span.length} days; longest is ${summary.longest.label} (${summary.longest.end - summary.longest.start} days).`;
  return (
    <DsSurface component="gantt-charts" label={label} {...surface}>
      <svg
        role="img"
        aria-label={description}
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
      >
        {valid.map((t, i) => {
          const x = scale(t.start);
          const w = Math.max(scale(t.end) - x, 2);
          return (
            <g key={i}>
              <text x={0} y={i * rowH + 15} fontSize={10}>
                {t.label}
              </text>
              <rect
                x={x}
                y={i * rowH + 4}
                width={w}
                height={rowH - 8}
                fill="currentColor"
                opacity={0.6}
              >
                <title>{`${t.label}: day ${t.start} to ${t.end}`}</title>
              </rect>
            </g>
          );
        })}
      </svg>
    </DsSurface>
  );
}
