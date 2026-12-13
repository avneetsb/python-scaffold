import { COLOR_PICKER_DEFAULT, COLOR_BLACK } from "../../tokens/colors";
import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "color";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-color-root] input { min-height: 44px; }",
);

/** Normalises a hex colour to lower-case #rrggbb; shorthand #rgb expands; anything else is null. */
export function parseHex(input: string): string | null {
  const s = input.trim().toLowerCase();
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(s);
  if (short) return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`;
  return /^#[0-9a-f]{6}$/.test(s) ? s : null;
}

export interface ColorPickersProps {
  initial?: string;
  onChange?: (hex: string) => void;
  label?: string;
}

/** ColorPickers: a colour entered as hex; only a valid colour is applied and reported, an invalid entry is flagged (ADR-0014). */
export function ColorPickers({
  initial = COLOR_PICKER_DEFAULT,
  onChange,
  label = "Brand colour",
}: ColorPickersProps) {
  const [value, setValue] = useState(parseHex(initial) ?? COLOR_BLACK);
  const [draft, setDraft] = useState(initial);
  const invalid = parseHex(draft) === null;

  function commit(next: string) {
    setDraft(next);
    const parsed = parseHex(next);
    if (parsed !== null) {
      setValue(parsed);
      onChange?.(parsed);
    }
  }

  return (
    <div data-color-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <label>
        {label}
        <input value={draft} aria-invalid={invalid} onChange={(e) => commit(e.target.value)} />
      </label>
      <span aria-hidden="true" style={{ background: value }} data-color={value} />
      {invalid ? <p role="alert">Enter a six-digit hex colour with a leading hash.</p> : null}
    </div>
  );
}
