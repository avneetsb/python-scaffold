import { useId, useState } from "react";

import { Input } from "../primitives";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "email";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-email-root] input { padding-inline: 12px; }",
);

export interface EmailInputsProps {
  label?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * EmailInputs (research email-inputs.md): type="email" for the keyboard, autocomplete="email",
 * spellcheck off, a 254-character maximum (GOV.UK), and an error that is real text tied to the
 * field by aria-describedby. The form is not validated by the browser (the custom text is shown instead).
 */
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
  const errorId = useId();

  return (
    <div data-email-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <Input
        type="email"
        label={label}
        value={current}
        invalid={invalid}
        aria-invalid={invalid}
        aria-describedby={invalid ? errorId : undefined}
        autoComplete="email"
        spellCheck={false}
        maxLength={254}
        disabled={disabled}
        onChange={(event) => {
          if (value === undefined) setInternal(event.target.value);
          onChange?.(event.target.value);
        }}
      />
      {invalid ? (
        <p id={errorId} role="alert" className="ds-text-xs ds-text-danger-strong">
          Enter an email address like name@example.com.
        </p>
      ) : null}
    </div>
  );
}
