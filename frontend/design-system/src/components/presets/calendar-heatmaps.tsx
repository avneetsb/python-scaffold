/** Intensity level 0 to 4 for a day's count, scaled to the busiest day; no activity is level 0. */
export function intensityLevel(count: number, max: number): number {
  if (!Number.isFinite(count) || count <= 0 || !Number.isFinite(max) || max <= 0) return 0;
  return Math.min(4, Math.max(1, Math.ceil((count / max) * 4)));
}

export interface CalendarHeatmapsProps {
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
}: CalendarHeatmapsProps) {
  const max = Math.max(0, ...days.map((d) => d.count));
  return (
    <div role="grid" aria-label={label}>
      {days.map((d) => (
        <div
          key={d.date}
          role="gridcell"
          aria-label={`${d.date}: ${d.count}`}
          data-level={intensityLevel(d.count, max)}
        />
      ))}
    </div>
  );
}
