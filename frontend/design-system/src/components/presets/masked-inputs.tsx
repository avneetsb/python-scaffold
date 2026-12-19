import { useId, useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "masked";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-masked-root] input { padding-inline: 12px; }",
);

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
  /** Receives the displayed (masked) value; the caller unmasks it with rawDigits when sending. */
  onChange?: (value: string) => void;
}

/**
 * MaskedInputs (research masked-inputs.md): a fixed-structure field. The format is a visible hint
 * linked by aria-describedby (not a placeholder), the label is visible, and copy, paste and
 * correction keep working because the mask only reformats what is typed.
 */
export function MaskedInputs({
  mask = "(999) 999-9999",
  label = "Phone",
  onChange,
}: MaskedInputsProps) {
  const [value, setValue] = useState("");
  const inputId = useId();
  const hintId = useId();
  return (
    <div data-masked-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <label htmlFor={inputId}>{label}</label>
      <p id={hintId} className="ds-text-xs">
        Format: {mask.replace(/9/g, "#")}
      </p>
      <input
        id={inputId}
        aria-describedby={hintId}
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          const next = applyMask(e.target.value, mask);
          setValue(next);
          onChange?.(next);
        }}
      />
    </div>
  );
}
