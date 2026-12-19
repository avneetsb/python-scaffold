import { useState } from "react";
import { revisionsAsOf, valueAsOf, type Observation } from "../../finance/asof";
import { money, toDecimalString } from "../../finance/money";
import { containerRule } from "../kernels/responsive";
import { DsSurface } from "../surface";

const CONTAINER_NAME = "point-in-time-picker";
const CONTAINER_CSS = [
  "[data-point-in-time-picker-root] label { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ds-space-2); color: var(--ds-text); }",
  "[data-point-in-time-picker-root] select { min-height: 44px; min-width: 44px; padding-inline: var(--ds-space-3); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-md); background: var(--ds-surface); color: var(--ds-text); font: inherit; }",
  "[data-point-in-time-picker-root] select:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  "[data-point-in-time-picker-root] .point-in-time-picker__readout { margin-block-start: var(--ds-space-3); font-variant-numeric: tabular-nums; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-point-in-time-picker-root] label { gap: var(--ds-space-3); }",
  ),
].join("\n");

/** Revisions of 2026Q3 and one 2026Q2 value, so the default picker shows a restatement and a filtered period. */
const DEFAULT_OBSERVATIONS: readonly Observation[] = [
  { period: "2026Q2", valueMinor: 98000n, knownAtMs: Date.UTC(2026, 6, 20) },
  { period: "2026Q3", valueMinor: 125000n, knownAtMs: Date.UTC(2026, 9, 15) },
  { period: "2026Q3", valueMinor: 126450n, knownAtMs: Date.UTC(2026, 10, 20) },
];

/** UTC calendar date of an epoch-millisecond time, as YYYY-MM-DD, so the text does not depend on the locale. Pure. */
export function utcDate(atMs: number): string {
  return new Date(atMs).toISOString().slice(0, 10);
}

/**
 * The distinct times a revision of `period` became known, oldest first. Each one changes the answer, so these are the
 * only as-of choices the picker offers. Pure.
 */
export function knownTimes(observations: readonly Observation[], period: string): number[] {
  const times = new Set<number>();
  for (const o of observations) if (o.period === period) times.add(o.knownAtMs);
  return Array.from(times).sort((a, b) => a - b);
}

/**
 * The sentence for `period` as of `atMs`: the revision known by then, its exact decimal value, and how many revisions
 * were known by then. Nothing known gives a plain statement. Pure (finance/asof, decision D8).
 */
export function asOfReadout(
  observations: readonly Observation[],
  period: string,
  atMs: number,
  currency: string,
): string {
  const asOf = utcDate(atMs);
  const known = valueAsOf(observations, period, atMs);
  if (known === null) return `Nothing was known for ${period} as of ${asOf}.`;
  const revisions = revisionsAsOf(observations, period, atMs).length;
  const value = toDecimalString(money(known.valueMinor, currency));
  const plural = revisions === 1 ? "revision" : "revisions";
  return `${period} as of ${asOf}: ${value} ${currency}, from the revision known ${utcDate(known.knownAtMs)} (${revisions} ${plural} known by then).`;
}

export interface PointInTimePickerProps {
  observations?: readonly Observation[];
  period?: string;
  currency?: string;
  /** Called with the chosen known-at time; the readout is already updated when it runs. */
  onAsOfChange?: (atMs: number) => void;
  label?: string;
}

/**
 * PointInTimePicker: choose an as-of date for one period and read the value known then (research fin-compare: as-of
 * semantics). The choices are the times a revision became known, so a later restatement never changes an earlier
 * answer. The select is a native control with a 44 pixel target; the readout is a status region that names the date,
 * the exact value and the revision count, so the answer is not conveyed by position or color alone.
 */
export function PointInTimePicker({
  observations = DEFAULT_OBSERVATIONS,
  period = "2026Q3",
  currency = "USD",
  onAsOfChange,
  label = "Point-in-time as-of picker",
}: PointInTimePickerProps) {
  const times = knownTimes(observations, period);
  const [asOfMs, setAsOfMs] = useState<number | null>(times[times.length - 1] ?? null);
  const readout =
    asOfMs === null
      ? `No revisions of ${period} are recorded.`
      : asOfReadout(observations, period, asOfMs, currency);
  return (
    <div
      data-point-in-time-picker-root=""
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="point-in-time-picker" label={label} aria-label={label}>
        <label>
          As of
          <select
            value={asOfMs ?? ""}
            disabled={times.length === 0}
            onChange={(event) => {
              const next = Number(event.target.value);
              setAsOfMs(next);
              onAsOfChange?.(next);
            }}
          >
            {times.map((t) => (
              <option key={t} value={t}>
                {utcDate(t)}
              </option>
            ))}
          </select>
        </label>
        <p className="point-in-time-picker__readout" role="status">
          {readout}
        </p>
      </DsSurface>
    </div>
  );
}
