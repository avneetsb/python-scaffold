import { useState } from "react";

import { isAllowedDate } from "./date-pickers";
import { isValidTime } from "./time-pickers";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "datetime";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-datetime-root] input { min-height: 44px; }",
);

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
    <div data-datetime-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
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
    </div>
  );
}
