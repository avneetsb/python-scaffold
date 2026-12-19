import { containerRule } from "../kernels/responsive";
import { kpiChange } from "./kpi-cards";

const CONTAINER_NAME = "metric";
const CONTAINER_CSS = `[data-metric-root] [data-metric-value] { font-size: var(--ds-text-xl); font-weight: var(--ds-weight-semibold); margin: 0; }${containerRule(
  CONTAINER_NAME,
  "md",
  "[data-metric-root] [data-metric-value] { font-size: var(--ds-text-2xl); }",
)}`;

export interface MetricTilesProps {
  label?: string;
  value?: number | null;
  unit?: string;
  previous?: number | null;
  loading?: boolean;
  error?: string;
}

/** MetricTiles: a single measure with its unit and change from the previous period, computed not typed (ADR-0014). */
export function MetricTiles({
  label = "Orders",
  value = 240,
  unit = "",
  previous = 200,
  loading = false,
  error,
}: MetricTilesProps) {
  const hasValue = value !== null && value !== undefined;
  const change =
    hasValue && previous !== null && previous !== undefined ? kpiChange(value, previous) : null;

  return (
    <div data-metric-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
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
        {!loading && !error && hasValue ? (
          <p data-metric-value>
            {value}
            {unit ? ` ${unit}` : ""}
          </p>
        ) : null}
        {!loading && !error && change !== null && change.percent !== null ? (
          <p>
            {change.direction === "up" ? "+" : change.direction === "down" ? "−" : ""}
            {Math.abs(change.percent)}%
          </p>
        ) : null}
      </section>
    </div>
  );
}
