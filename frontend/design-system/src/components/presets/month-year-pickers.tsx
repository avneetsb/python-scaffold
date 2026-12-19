import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "month-year";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-month-root] input { min-height: 44px; }",
);

/** A month is valid as YYYY-MM with the month 01 to 12. */
export function isValidMonth(value: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

export interface MonthYearPickersProps {
  min?: string;
  max?: string;
  onChange?: (month: string) => void;
  label?: string;
}

/** MonthYearPickers: a month within an allowed range, stored as YYYY-MM; an out-of-range month is flagged and not reported (ADR-0014). */
export function MonthYearPickers({
  min,
  max,
  onChange,
  label = "Billing month",
}: MonthYearPickersProps) {
  const [value, setValue] = useState("");
  const inRange =
    value === "" ||
    (isValidMonth(value) &&
      (min === undefined || value >= min) &&
      (max === undefined || value <= max));
  return (
    <div data-month-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <label>
        {label}
        <input
          type="month"
          value={value}
          min={min}
          max={max}
          aria-invalid={!inRange}
          onChange={(e) => {
            const next = e.target.value;
            setValue(next);
            if (
              isValidMonth(next) &&
              (min === undefined || next >= min) &&
              (max === undefined || next <= max)
            )
              onChange?.(next);
          }}
        />
        {inRange ? null : <span role="alert">Choose a month in range.</span>}
      </label>
    </div>
  );
}
