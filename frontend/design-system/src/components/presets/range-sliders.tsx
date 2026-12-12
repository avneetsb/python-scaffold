import { RangeSlider } from "../kernels/controls";

export interface RangeSlidersProps {
  label?: string;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: [number, number];
  disabled?: boolean;
  onChange?: (range: [number, number]) => void;
}

/** RangeSliders: a single slider track with a low and a high bound (catalog, ADR-0014). */
export function RangeSliders({
  label = "Price range",
  min = 0,
  max = 100,
  step = 1,
  defaultValue,
  disabled = false,
  onChange,
}: RangeSlidersProps) {
  return (
    <RangeSlider
      label={label}
      min={min}
      max={max}
      step={step}
      defaultValue={defaultValue}
      disabled={disabled}
      onChange={onChange}
    />
  );
}
