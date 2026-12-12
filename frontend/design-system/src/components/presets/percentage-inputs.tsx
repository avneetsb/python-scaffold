import { useState } from "react";

import { Input } from "../primitives";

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

/** PercentageInputs: a percentage field that clamps to 0 through 100 and reports a number (ADR-0014). */
export function PercentageInputs({
  label = "Discount",
  value,
  defaultValue = 0,
  disabled = false,
  onChange,
}: PercentageInputsProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;

  return (
    <div className="ds-flex ds-items-end ds-gap-1">
      <Input
        type="number"
        label={label}
        value={current}
        min={0}
        max={100}
        step="any"
        disabled={disabled}
        onChange={(event) => {
          const next = clampPercent(Number(event.target.value));
          if (value === undefined) setInternal(next);
          onChange?.(next);
        }}
      />
      <span className="ds-pb-2 ds-text-sm" aria-hidden="true">
        %
      </span>
    </div>
  );
}
