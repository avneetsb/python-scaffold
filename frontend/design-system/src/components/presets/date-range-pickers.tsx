import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "date-range";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-range-root] input { min-height: 44px; }",
);

/** A range is valid when both ends are YYYY-MM-DD and the end is on or after the start. */
export function isValidRange(start: string, end: string): boolean {
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  return iso.test(start) && iso.test(end) && end >= start;
}

export interface DateRangePickersProps {
  onChange?: (range: { start: string; end: string } | null) => void;
  label?: string;
}

/** DateRangePickers: a start and an end date; an end before the start is flagged and no range is reported (ADR-0014). */
export function DateRangePickers({ onChange, label = "Stay" }: DateRangePickersProps) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const complete = start !== "" && end !== "";
  const ok = !complete || isValidRange(start, end);

  function update(nextStart: string, nextEnd: string) {
    const valid = nextStart !== "" && nextEnd !== "" && isValidRange(nextStart, nextEnd);
    onChange?.(valid ? { start: nextStart, end: nextEnd } : null);
  }

  return (
    <div data-range-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <fieldset aria-label={label}>
        <input
          type="date"
          aria-label="Start"
          value={start}
          onChange={(e) => {
            setStart(e.target.value);
            update(e.target.value, end);
          }}
        />
        <input
          type="date"
          aria-label="End"
          value={end}
          aria-invalid={!ok}
          onChange={(e) => {
            setEnd(e.target.value);
            update(start, e.target.value);
          }}
        />
        {ok ? null : <p role="alert">The end date must be on or after the start date.</p>}
      </fieldset>
    </div>
  );
}
