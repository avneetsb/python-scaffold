import { useState } from "react";

import { Input } from "../primitives";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "phone";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-phone-root] input { padding-inline: 12px; }",
);

export interface PhoneNumberInputsProps {
  label?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  onChange?: (digits: string) => void;
}

/** Formats up to ten digits as (XXX) XXX-XXXX; the stored value is digits only (ADR-0014). */
export function formatUsPhone(digits: string): string {
  const d = digits.replace(/\D/g, "").slice(0, 10);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

/**
 * PhoneNumberInputs (research phone-number-inputs.md): a single tel field that accepts any
 * familiar format while typing, so the caret never jumps. The display is formatted only on
 * blur (presentation), and the value reported to onChange is always the digits.
 */
export function PhoneNumberInputs({
  label = "Phone number",
  value,
  defaultValue = "",
  disabled = false,
  onChange,
}: PhoneNumberInputsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const [editing, setEditing] = useState(false);
  const digits = (value ?? internal).replace(/\D/g, "").slice(0, 10);
  const shown = editing ? (value ?? internal) : formatUsPhone(digits);

  return (
    <div data-phone-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <Input
        type="tel"
        label={label}
        value={shown}
        inputMode="numeric"
        autoComplete="tel-national"
        disabled={disabled}
        onFocus={() => setEditing(true)}
        onBlur={() => setEditing(false)}
        onChange={(event) => {
          const next = event.target.value.replace(/\D/g, "").slice(0, 10);
          if (value === undefined) setInternal(event.target.value);
          onChange?.(next);
        }}
      />
    </div>
  );
}
