import { useState } from "react";

import { Input } from "../primitives";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "single-line";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-single-root] input { padding-inline: 12px; }",
);

/**
 * SingleLineTextInputs (research single-line-text-inputs.md): a visible label, no placeholder
 * standing in for the label, an autocomplete token that states the field's purpose (WCAG 1.3.5),
 * and a 16 px font so iOS Safari does not zoom on focus (CSS-Tricks).
 */
export interface SingleLineTextInputsProps {
  label?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
  /** An autocomplete token from the WCAG input-purpose list, for example "email" or "name". */
  autoComplete?: string;
  onChange?: (value: string) => void;
}

/** SingleLineTextInputs: a labelled one-line text field with a live character count (ADR-0014). */
export function SingleLineTextInputs({
  label = "Project name",
  value,
  defaultValue = "",
  placeholder,
  maxLength = 60,
  disabled = false,
  autoComplete = "off",
  onChange,
}: SingleLineTextInputsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;

  return (
    <div
      className="ds-stack-1"
      data-single-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <Input
        label={label}
        value={current}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        autoComplete={autoComplete}
        style={{ fontSize: "16px" }}
        onChange={(event) => {
          if (value === undefined) setInternal(event.target.value);
          onChange?.(event.target.value);
        }}
      />
      <p className="ds-text-xs" data-char-count>
        {current.length}/{maxLength}
      </p>
    </div>
  );
}
