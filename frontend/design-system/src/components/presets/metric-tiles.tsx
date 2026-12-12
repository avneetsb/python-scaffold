import { kpiChange } from "./kpi-cards";

export interface MetricTilesProps {
  label?: string;
  value?: number;
  unit?: string;
  previous?: number;
}

/** MetricTiles: a single measure with its unit and change from the previous period, computed not typed (ADR-0014). */
export function MetricTiles({
  label = "Orders",
  value = 240,
  unit = "",
  previous = 200,
}: MetricTilesProps) {
  const c = kpiChange(value, previous);
  return (
    <section aria-label={label} data-direction={c.direction}>
      <p>{label}</p>
      <p>
        {value}
        {unit ? ` ${unit}` : ""}
      </p>
      {c.percent === null ? null : (
        <p>
          {c.direction === "up" ? "+" : c.direction === "down" ? "−" : ""}
          {Math.abs(c.percent)}%
        </p>
      )}
    </section>
  );
}
