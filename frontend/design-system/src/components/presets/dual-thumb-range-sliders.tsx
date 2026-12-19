import { useState } from "react";

import { RangeSlider } from "../kernels/controls";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "dual-range";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-dual-root] input { min-height: 44px; }",
);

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
    <div
      className="ds-stack-1"
      data-dual-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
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
