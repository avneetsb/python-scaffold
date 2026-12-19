import { ChartFrame, type ChartStateProps } from "../chart-frame";

/** Intensity level 0 to 4 for a day's count, scaled to the busiest day; no activity is level 0. */
export function intensityLevel(count: number, max: number): number {
  if (!Number.isFinite(count) || count <= 0 || !Number.isFinite(max) || max <= 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil((count / max) * 4)));
}

// Token fill per level: level 0 is the sunken surface, levels 1 to 4 step through the brand ramp.
const LEVEL_FILL = [
  "var(--ds-surface-sunken)",
  "var(--ds-color-brand-100)",
  "var(--ds-color-brand-300)",
  "var(--ds-color-brand-500)",
  "var(--ds-color-brand-700)",
] as const;

export interface CalendarHeatmapsProps extends ChartStateProps {
  days?: ReadonlyArray<{ date: string; count: number }>;
  label?: string;
}

/** CalendarHeatmaps: one cell per day shaded by activity, scaled to the busiest day so the shading is relative (ADR-0014). */
export function CalendarHeatmaps({
  days = [
    { date: "2026-06-01", count: 2 },
    { date: "2026-06-02", count: 8 },
    { date: "2026-06-03", count: 0 },
  ],
  label = "Activity",
  loading,
  error,
}: CalendarHeatmapsProps) {
  const max = Math.max(0, ...days.map((d) => d.count));
  const weeks = Array.from({ length: Math.ceil(days.length / 7) }, (_, w) =>
    days.slice(w * 7, w * 7 + 7),
  );
  return (
    <ChartFrame
      component="calendar-heatmaps"
      label={label}
      empty={days.length === 0}
      loading={loading}
      error={error}
    >
      <div role="grid" aria-label={label}>
        {weeks.map((week, w) => (
          <div role="row" key={w} style={{ display: "flex", gap: "2px" }}>
            {week.map((d) => {
              const level = intensityLevel(d.count, max);
              return (
                <div
                  key={d.date}
                  role="gridcell"
                  aria-label={`${d.date}: ${d.count}`}
                  data-level={level}
                  style={{ width: "1rem", height: "1rem", background: LEVEL_FILL[level] }}
                />
              );
            })}
          </div>
        ))}
      </div>
    </ChartFrame>
  );
}
