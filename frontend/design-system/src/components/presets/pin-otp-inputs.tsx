import { useId } from "react";

import { DsSurface, type DsSurfaceProps } from "../surface";

/** Keeps only digits, and at most `length` of them. */
export function pinDigits(value: string, length: number): string {
  return value.replace(/\D/g, "").slice(0, Math.max(0, length));
}

/** Pure PIN/OTP state: how many digits are entered and whether the code is complete. */
export function pinState(value: string, length: number) {
  const digits = pinDigits(value, length);
  return { digits, filled: digits.length, complete: length > 0 && digits.length === length };
}

export interface PINOTPInputsProps extends Omit<
  DsSurfaceProps,
  "component" | "label" | "onChange"
> {
  /** Number of digit boxes (default 6). */
  length?: number;
  value?: string;
  onChange?: (digits: string) => void;
  label?: string;
}

/**
 * PIN/OTP input: a single digit field of `length` boxes. Non-digits are rejected and the value is capped
 * at `length`, so the reported value is always a valid code prefix.
 */
export function PINOTPInputs({
  length = 6,
  value = "",
  onChange,
  label = "PIN/OTP",
  ...surface
}: PINOTPInputsProps) {
  const state = pinState(value, length);
  const statusId = useId();
  return (
    <DsSurface component="pin-otp-inputs" label={label} {...surface}>
      <div role="group" aria-label={label}>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label={`${label} (${length} digits)`}
          aria-describedby={statusId}
          value={state.digits}
          onChange={(e) => onChange?.(pinDigits(e.target.value, length))}
        />
        <p id={statusId}>
          {state.complete
            ? `Complete: ${length} digits entered.`
            : `${state.filled} of ${length} digits entered.`}
        </p>
      </div>
    </DsSurface>
  );
}
