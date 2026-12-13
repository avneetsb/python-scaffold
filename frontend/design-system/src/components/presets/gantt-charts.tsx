import type { ReactNode } from "react";
import { ChartFrame, type ChartStateProps } from "../chart-frame";
import type { DsSurfaceProps } from "../surface";

/** One task on the timeline. Start and end are day numbers; end must not precede start. */
export interface GanttTask {
  label: string;
  start: number;
  end: number;
}

export interface GanttChartsProps
  extends Omit<DsSurfaceProps, "component" | "label">, ChartStateProps {
  tasks?: readonly GanttTask[];
  title?: string;
}

export interface GanttSummary {
  count: number;
  span: { start: number; end: number; length: number } | null;
  longest: GanttTask | null;
}

/** Tasks with finite days whose end is on or after their start; the rest are not drawn or counted. */
function validTasks(tasks: readonly GanttTask[]): GanttTask[] {
  return tasks.filter(
    (t) => Number.isFinite(t.start) && Number.isFinite(t.end) && t.end >= t.start,
  );
}

/**
 * Pure Gantt contract: keeps only tasks with finite days and end on or after start, then reports the
 * overall span (earliest start to latest end), the number of valid tasks and the longest task.
 */
export function ganttSummary(tasks: readonly GanttTask[]): GanttSummary {
  const valid = validTasks(tasks);
  if (valid.length === 0) return { count: 0, span: null, longest: null };
  const start = Math.min(...valid.map((t) => t.start));
  const end = Math.max(...valid.map((t) => t.end));
  const longest = valid.reduce((best, t) => (t.end - t.start > best.end - best.start ? t : best));
  return { count: valid.length, span: { start, end, length: end - start }, longest };
}

/**
 * Gantt chart: one row per valid task, bar placed on the shared day axis. The accessible description
 * comes from the same summary the drawing uses. The chart frame names the region and owns the states.
 */
export function GanttCharts({ tasks = [], title, loading, error, ...surface }: GanttChartsProps) {
  const summary = ganttSummary(tasks);
  const label = title ?? "Gantt charts";
  const { span, longest } = summary;
  let drawing: ReactNode;
  if (span && longest) {
    const valid = validTasks(tasks);
    const { start, length } = span;
    const width = 320;
    const rowH = 22;
    const labelW = 90;
    const height = valid.length * rowH + 8;
    const scale = (v: number) => labelW + ((v - start) / (length || 1)) * (width - labelW - 8);
    const description = `Gantt chart of ${summary.count} tasks over ${length} days; longest is ${longest.label} (${longest.end - longest.start} days).`;
    drawing = (
      <svg
        role="img"
        aria-label={description}
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: "100%", height: "auto" }}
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
    );
  }
  return (
    <ChartFrame
      component="gantt-charts"
      label={label}
      empty={summary.count === 0}
      loading={loading}
      error={error}
      {...surface}
    >
      {drawing}
    </ChartFrame>
  );
}
