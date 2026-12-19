import { useId, useState } from "react";

import { Input } from "../primitives";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "password";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-password-root] input { padding-inline: 12px; }",
);

export interface PasswordFieldsProps {
  label?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  /** "new-password" for registration, "current-password" for sign-in (MDN, Chrome). */
  autoComplete?: "new-password" | "current-password";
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
 * PasswordFields (research password-fields.md): a masked field with a visible show/hide button
 * tied to the input by aria-controls, spellcheck and autocapitalize off, the autocomplete token
 * the caller states, and a strength reading that is advice in text, not a pass/fail rule.
 */
export function PasswordFields({
  label = "Password",
  value,
  defaultValue = "",
  disabled = false,
  autoComplete = "new-password",
  onChange,
}: PasswordFieldsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const [visible, setVisible] = useState(false);
  const current = value ?? internal;
  const strength = passwordStrength(current);
  const inputId = useId();

  return (
    <div
      className="ds-stack-1"
      data-password-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <Input
        id={inputId}
        type={visible ? "text" : "password"}
        label={label}
        value={current}
        disabled={disabled}
        autoComplete={autoComplete}
        spellCheck={false}
        autoCapitalize="none"
        onChange={(event) => {
          if (value === undefined) setInternal(event.target.value);
          onChange?.(event.target.value);
        }}
      />
      <button
        type="button"
        className="ds-text-xs ds-underline"
        aria-controls={inputId}
        aria-pressed={visible}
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
