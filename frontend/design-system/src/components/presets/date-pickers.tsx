import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "date";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-date-root] input { min-height: 44px; }",
);

/** A date is valid when it is a real calendar day in YYYY-MM-DD form and lies between min and max inclusive. */
export function isAllowedDate(value: string, min?: string, max?: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  if (y === undefined || m === undefined || d === undefined) return false;
  const real = new Date(Date.UTC(y, m - 1, d));
  if (real.getUTCFullYear() !== y || real.getUTCMonth() !== m - 1 || real.getUTCDate() !== d)
    return false;
  if (min !== undefined && value < min) return false;
  if (max !== undefined && value > max) return false;
  return true;
}

export interface DatePickersProps {
  min?: string;
  max?: string;
  initial?: string;
  onChange?: (date: string) => void;
  label?: string;
}

/** DatePickers: a date within an allowed range; a date outside the range or not a real day is flagged and not reported (ADR-0014). */
export function DatePickers({
  min,
  max,
  initial = "",
  onChange,
  label = "Start date",
}: DatePickersProps) {
  const [value, setValue] = useState(initial);
  const ok = value === "" || isAllowedDate(value, min, max);

  return (
    <div data-date-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <label>
        {label}
        <input
          type="date"
          value={value}
          min={min}
          max={max}
          aria-invalid={!ok}
          onChange={(e) => {
            const next = e.target.value;
            setValue(next);
            if (isAllowedDate(next, min, max)) onChange?.(next);
          }}
        />
        {ok ? null : (
          <span role="alert">
            Choose a date between {min ?? "any"} and {max ?? "any"}.
          </span>
        )}
      </label>
    </div>
  );
}
