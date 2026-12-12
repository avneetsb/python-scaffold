import { useState } from "react";

import { Input } from "../primitives";

export interface PasswordFieldsProps {
  label?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
}

/** Scores a password 0 to 4 from length and character classes. */
export function passwordStrength(password: string): number {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

const STRENGTH_LABEL = ["Very weak", "Weak", "Fair", "Good", "Strong"];

/**
 * PasswordFields: a masked password field with a show/hide toggle and a strength meter that is
 * computed from the value, not guessed (ADR-0014).
 */
export function PasswordFields({
  label = "Password",
  value,
  defaultValue = "",
  disabled = false,
  onChange,
}: PasswordFieldsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const [visible, setVisible] = useState(false);
  const current = value ?? internal;
  const strength = passwordStrength(current);

  return (
    <div className="ds-stack-1">
      <Input
        type={visible ? "text" : "password"}
        label={label}
        value={current}
        disabled={disabled}
        onChange={(event) => {
          if (value === undefined) setInternal(event.target.value);
          onChange?.(event.target.value);
        }}
      />
      <button
        type="button"
        className="ds-text-xs ds-underline"
        onClick={() => setVisible((v) => !v)}
      >
        {visible ? "Hide password" : "Show password"}
      </button>
      <p className="ds-text-xs" data-strength={strength}>
        Strength: {current.length === 0 ? "not set" : STRENGTH_LABEL[strength]}
      </p>
    </div>
  );
}
