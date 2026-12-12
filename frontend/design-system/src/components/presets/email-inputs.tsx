import { useState } from "react";

import { Input } from "../primitives";

export interface EmailInputsProps {
  label?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** EmailInputs: an email address field that reports whether the address is well formed (ADR-0014). */
export function EmailInputs({
  label = "Email address",
  value,
  defaultValue = "",
  disabled = false,
  onChange,
}: EmailInputsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const invalid = current.length > 0 && !EMAIL.test(current);

  return (
    <div className="ds-stack-1">
      <Input
        type="email"
        label={label}
        value={current}
        invalid={invalid}
        aria-invalid={invalid}
        disabled={disabled}
        onChange={(event) => {
          if (value === undefined) setInternal(event.target.value);
          onChange?.(event.target.value);
        }}
      />
      {invalid ? (
        <p role="alert" className="ds-text-xs ds-text-danger-strong">
          Enter an email address like name@example.com.
        </p>
      ) : null}
    </div>
  );
}
