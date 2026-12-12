import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "kpi";
const CONTAINER_CSS = `[data-kpi-root] [data-kpi-value] { font-size: var(--ds-text-xl); font-weight: var(--ds-weight-semibold); margin: 0; }${containerRule(
  CONTAINER_NAME,
  "md",
  "[data-kpi-root] [data-kpi-value] { font-size: var(--ds-text-2xl); }",
)}`;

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

/** The change in words, so the direction is not carried by colour alone (WCAG 1.4.1). */
function changeInWords(change: {
  percent: number | null;
  direction: "up" | "down" | "flat";
}): string | null {
  if (change.percent === null) return null;
  if (change.direction === "flat") return "No change";
  const words = change.direction === "up" ? "Up" : "Down";
  return `${words} ${Math.abs(change.percent)}%`;
}

export interface KPICardsProps {
  label?: string;
  value?: number | null;
  previous?: number | null;
  loading?: boolean;
  error?: string;
}

/** KPICards: one headline number with its change from the last period, direction stated in words (ADR-0014). */
export function KPICards({
  label = "Revenue",
  value = 1200,
  previous = 1000,
  loading = false,
  error,
}: KPICardsProps) {
  const hasValue = value !== null && value !== undefined;
  const change =
    hasValue && previous !== null && previous !== undefined ? kpiChange(value, previous) : null;
  const changeText = change === null ? null : changeInWords(change);

  return (
    <div data-kpi-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <section
        aria-label={label}
        aria-busy={loading}
        data-direction={change?.direction ?? "flat"}
        style={{ color: "var(--ds-text)" }}
      >
        <p>{label}</p>
        {loading ? <p role="status">Loading…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {!loading && !error && !hasValue ? <p>No value yet.</p> : null}
        {!loading && !error && hasValue ? <p data-kpi-value>{value}</p> : null}
        {!loading && !error && changeText !== null ? <p>{changeText}</p> : null}
      </section>
    </div>
  );
}
