import { useState } from "react";

import { Input } from "../primitives";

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

/** PhoneNumberInputs: a US phone field that formats as you type and keeps only the digits. */
export function PhoneNumberInputs({
  label = "Phone number",
  value,
  defaultValue = "",
  disabled = false,
  onChange,
}: PhoneNumberInputsProps) {
  const [internal, setInternal] = useState(formatUsPhone(defaultValue));
  const current = value !== undefined ? formatUsPhone(value) : internal;

  return (
    <Input
      type="tel"
      label={label}
      value={current}
      inputMode="numeric"
      disabled={disabled}
      onChange={(event) => {
        const digits = event.target.value.replace(/\D/g, "").slice(0, 10);
        if (value === undefined) setInternal(formatUsPhone(digits));
        onChange?.(digits);
      }}
    />
  );
}
