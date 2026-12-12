import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "stat";
const CONTAINER_CSS = `[data-stat-root] [data-stat-value] { font-size: var(--ds-text-xl); font-weight: var(--ds-weight-semibold); margin: 0; }${containerRule(
  CONTAINER_NAME,
  "md",
  "[data-stat-root] [data-stat-value] { font-size: var(--ds-text-2xl); }",
)}`;

/** A stat rendered as a whole number with its unit; non-finite values are shown as an explicit dash. */
export function statText(value: number, unit: string): string {
  if (!Number.isFinite(value)) return "—";
  const rounded = Math.round(value);
  return unit.trim() === "" ? String(rounded) : `${rounded} ${unit.trim()}`;
}

export interface StatBlocksProps {
  label?: string;
  value?: number | null;
  unit?: string;
  loading?: boolean;
  error?: string;
}

/** StatBlocks: one headline figure with a plain label; a missing figure says so and a non-finite figure shows a dash, never NaN (ADR-0014). */
export function StatBlocks({
  label = "Average response",
  value = 182.4,
  unit = "ms",
  loading = false,
  error,
}: StatBlocksProps) {
  let figure: string | null;
  if (loading || error) figure = null;
  else if (value === null || value === undefined) figure = "No value yet.";
  else figure = statText(value, unit);

  return (
    <div data-stat-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <section aria-label={label} aria-busy={loading} style={{ color: "var(--ds-text)" }}>
        <p>{label}</p>
        {loading ? <p role="status">Loading…</p> : null}
        {error ? <p role="alert">{error}</p> : null}
        {figure === null ? null : <p data-stat-value>{figure}</p>}
      </section>
    </div>
  );
}
