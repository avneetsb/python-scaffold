import { useState } from "react";

/** A time is valid as 24-hour HH:MM, with hours 00 to 23 and minutes 00 to 59. */
export function isValidTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export interface TimePickersProps {
  initial?: string;
  onChange?: (time: string) => void;
  label?: string;
}

/** TimePickers: a 24-hour time; only a valid time is reported, anything else is flagged (ADR-0014). */
export function TimePickers({
  initial = "09:30",
  onChange,
  label = "Start time",
}: TimePickersProps) {
  const [value, setValue] = useState(initial);
  const ok = isValidTime(value);
  return (
    <label>
      {label}
      <input
        value={value}
        aria-invalid={!ok}
        placeholder="HH:MM"
        onChange={(e) => {
          setValue(e.target.value);
          if (isValidTime(e.target.value)) onChange?.(e.target.value);
        }}
      />
      {ok ? null : <span role="alert">Use 24-hour time, like 14:05.</span>}
    </label>
  );
}
