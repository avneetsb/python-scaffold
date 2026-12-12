import { useState } from "react";

import { RangeSlider } from "../kernels/controls";

export interface DualThumbRangeSlidersProps {
  label?: string;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: [number, number];
  disabled?: boolean;
  onChange?: (range: [number, number]) => void;
}

/**
 * DualThumbRangeSliders: the range slider with its current bounds written out, so the selected
 * range is readable without the track (ADR-0014).
 */
export function DualThumbRangeSliders({
  label = "Amount",
  min = 0,
  max = 1000,
  step = 10,
  defaultValue = [100, 500],
  disabled = false,
  onChange,
}: DualThumbRangeSlidersProps) {
  const [range, setRange] = useState<[number, number]>(defaultValue);

  function update(next: [number, number]) {
    setRange(next);
    onChange?.(next);
  }

  return (
    <div className="ds-stack-1">
      <RangeSlider
        label={label}
        min={min}
        max={max}
        step={step}
        defaultValue={defaultValue}
        disabled={disabled}
        onChange={update}
      />
      <p className="ds-text-sm" data-range-summary>
        {range[0]} to {range[1]}
      </p>
    </div>
  );
}
