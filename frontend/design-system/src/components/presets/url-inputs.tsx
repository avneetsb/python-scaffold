import { useState } from "react";

import { Input } from "../primitives";

export interface URLInputsProps {
  label?: string;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  onChange?: (value: string) => void;
}

/** True when the text is an absolute http or https URL. */
export function isWebUrl(text: string): boolean {
  try {
    const url = new URL(text);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

/** URLInputs: a web address field that accepts only absolute http or https URLs (ADR-0014). */
export function URLInputs({
  label = "Website",
  value,
  defaultValue = "",
  disabled = false,
  onChange,
}: URLInputsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const invalid = current.length > 0 && !isWebUrl(current);

  return (
    <div className="ds-stack-1">
      <Input
        type="url"
        label={label}
        value={current}
        invalid={invalid}
        disabled={disabled}
        onChange={(event) => {
          if (value === undefined) setInternal(event.target.value);
          onChange?.(event.target.value);
        }}
      />
      {invalid ? (
        <p role="alert" className="ds-text-xs ds-text-danger-strong">
          Enter a full address starting with https://.
        </p>
      ) : null}
    </div>
  );
}
