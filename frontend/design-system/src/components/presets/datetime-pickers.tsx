import { useState } from "react";

import { isAllowedDate } from "./date-pickers";
import { isValidTime } from "./time-pickers";

/** A date and time together are valid only when both parts are valid; the combined value is "date time". */
export function combineDatetime(date: string, time: string): string | null {
  if (!isAllowedDate(date) || !isValidTime(time)) return null;
  return `${date} ${time}`;
}

export interface DatetimePickersProps {
  onChange?: (value: string | null) => void;
  label?: string;
}

/** DatetimePickers: one date and one time; the combined value is reported only once both are valid (ADR-0014). */
export function DatetimePickers({ onChange, label = "Appointment" }: DatetimePickersProps) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  function update(nextDate: string, nextTime: string) {
    onChange?.(combineDatetime(nextDate, nextTime));
  }

  return (
    <fieldset aria-label={label}>
      <input
        type="date"
        aria-label="Date"
        value={date}
        onChange={(e) => {
          setDate(e.target.value);
          update(e.target.value, time);
        }}
      />
      <input
        aria-label="Time"
        placeholder="HH:MM"
        value={time}
        onChange={(e) => {
          setTime(e.target.value);
          update(date, e.target.value);
        }}
      />
    </fieldset>
  );
}
