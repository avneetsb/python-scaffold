/** Change from the previous period as a signed whole percentage; no previous value means no change is shown. */
export function kpiChange(
  current: number,
  previous: number,
): { percent: number | null; direction: "up" | "down" | "flat" } {
  if (!Number.isFinite(current) || !Number.isFinite(previous) || previous === 0) {
    return { percent: null, direction: "flat" };
  }
  const percent = Math.round(((current - previous) / Math.abs(previous)) * 100);
  return { percent, direction: percent > 0 ? "up" : percent < 0 ? "down" : "flat" };
}

export interface KPICardsProps {
  label?: string;
  value?: number;
  previous?: number;
}

/** KPICards: one headline number with its change from the last period, direction stated in words (ADR-0014). */
export function KPICards({ label = "Revenue", value = 1200, previous = 1000 }: KPICardsProps) {
  const c = kpiChange(value, previous);
  return (
    <section aria-label={label} data-direction={c.direction}>
      <p>{label}</p>
      <p>{value}</p>
      {c.percent === null ? null : (
        <p>
          {c.direction === "up" ? "Up" : c.direction === "down" ? "Down" : "No change"}{" "}
          {Math.abs(c.percent)}%
        </p>
      )}
    </section>
  );
}
