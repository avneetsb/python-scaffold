import { useState } from "react";

/**
 * Applies a mask to raw input: each "9" in the mask takes one digit from the input, and the literal
 * characters of the mask are inserted as they are reached. Extra input is dropped.
 */
export function applyMask(raw: string, mask: string): string {
  const digits = raw.replace(/\D/g, "");
  let out = "";
  let di = 0;
  for (const ch of mask) {
    if (di >= digits.length) break;
    if (ch === "9") {
      out += digits[di];
      di += 1;
    } else {
      out += ch;
    }
  }
  return out;
}

export interface MaskedInputsProps {
  mask?: string;
  label?: string;
  onChange?: (value: string) => void;
}

/** MaskedInputs: a field that formats what is typed to a pattern such as a phone or card number (ADR-0014). */
export function MaskedInputs({
  mask = "(999) 999-9999",
  label = "Phone",
  onChange,
}: MaskedInputsProps) {
  const [value, setValue] = useState("");
  return (
    <input
      aria-label={label}
      inputMode="numeric"
      value={value}
      onChange={(e) => {
        const next = applyMask(e.target.value, mask);
        setValue(next);
        onChange?.(next);
      }}
    />
  );
}
