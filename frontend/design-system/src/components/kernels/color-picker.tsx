import { COLOR_WHITE } from "../../tokens/colors";
import { useState } from "react";
import { parseHex } from "./theme";
import { ColorSwatch, contrastStatus, type ContrastStatus } from "./color";

/**
 * Color picker primitive (color kernel): a hex text field with a live swatch
 * and the WCAG contrast level against a background. Invalid input is marked
 * with aria-invalid and never reported through onChange, so a consumer only
 * receives colours it can use. Validation is `parseHex`, the same function the
 * contrast check uses. No runtime dependency.
 */

/** True when the text is a valid #rgb or #rrggbb colour. Pure. */
export function isValidHex(text: string): boolean {
  try {
    parseHex(text);
    return true;
  } catch {
    return false;
  }
}

export interface ColorPickerProps {
  label: string;
  value: string;
  background?: string;
  onChange?: (hex: string) => void;
}

/** Hex colour input with swatch and contrast status against an optional background. */
export function ColorPicker({
  label,
  value,
  background = COLOR_WHITE,
  onChange,
}: ColorPickerProps) {
  const [text, setText] = useState(value);
  const valid = isValidHex(text);
  const status: ContrastStatus | null = valid ? contrastStatus(text.trim(), background) : null;

  return (
    <div>
      <label>
        {label}{" "}
        <input
          type="text"
          value={text}
          aria-invalid={valid ? undefined : true}
          onChange={(e) => {
            setText(e.target.value);
            if (isValidHex(e.target.value)) onChange?.(e.target.value.trim());
          }}
        />
      </label>
      {valid ? (
        <ColorSwatch hex={text.trim()} label={label} />
      ) : (
        <span role="alert">Enter a six-digit hex colour with a leading hash.</span>
      )}
      {status !== null ? <span data-contrast={status}>{status}</span> : null}
    </div>
  );
}
