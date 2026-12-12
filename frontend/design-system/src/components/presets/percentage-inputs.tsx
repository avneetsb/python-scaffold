import { useId, useState } from "react";

import { Input } from "../primitives";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "percentage";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-percent-root] input { padding-inline: 12px; }",
);

export interface PercentageInputsProps {
  label?: string;
  value?: number;
  defaultValue?: number;
  disabled?: boolean;
  onChange?: (percent: number) => void;
}

/** Clamps a percentage to the closed range 0 to 100. */
export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

/**
 * PercentageInputs (research percentage-inputs.md): a text field with inputmode decimal (not
 * type number, which does not constrain typed input and shows decimals), a visible % suffix
 * linked by aria-describedby, and a value clamped to 0 through 100 in code.
 */
export function PercentageInputs({
  label = "Discount",
  value,
  defaultValue = 0,
  disabled = false,
  onChange,
}: PercentageInputsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const suffixId = useId();

  return (
    <div
      className="ds-flex ds-items-end ds-gap-1"
      data-percent-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <Input
        type="text"
        inputMode="decimal"
        label={label}
        value={current}
        disabled={disabled}
        aria-describedby={suffixId}
        onChange={(event) => {
          const next = clampPercent(Number(event.target.value));
          if (value === undefined) setInternal(next);
          onChange?.(next);
        }}
      />
      <span id={suffixId} className="ds-pb-2 ds-text-sm">
        percent
      </span>
    </div>
  );
}
