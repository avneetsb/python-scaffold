import { useState } from "react";

import { Input } from "../primitives";

export interface SingleLineTextInputsProps {
  label?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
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
  onChange,
}: SingleLineTextInputsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;

  return (
    <div className="ds-stack-1">
      <Input
        label={label}
        value={current}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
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
