import { useId, useState } from "react";

import { Input } from "../primitives";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "url";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-url-root] input { padding-inline: 12px; }",
);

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

/**
 * URLInputs (research url-inputs.md): type="url" for the keyboard, a scheme check because the
 * browser accepts "a:", a visible hint with the expected format linked by aria-describedby,
 * autocapitalize off, and an error that is real text linked to the field.
 */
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
  const hintId = useId();
  const errorId = useId();
  const describedBy = invalid ? `${hintId} ${errorId}` : hintId;

  return (
    <div
      className="ds-stack-1"
      data-url-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <Input
        type="url"
        label={label}
        value={current}
        invalid={invalid}
        disabled={disabled}
        autoComplete="url"
        autoCapitalize="off"
        aria-describedby={describedBy}
        onChange={(event) => {
          if (value === undefined) setInternal(event.target.value);
          onChange?.(event.target.value);
        }}
      />
      <p id={hintId} className="ds-text-xs">
        Use the format https://example.org
      </p>
      {invalid ? (
        <p id={errorId} role="alert" className="ds-text-xs ds-text-danger-strong">
          Enter a full address starting with https://.
        </p>
      ) : null}
    </div>
  );
}
