import { RangeSlider } from "../kernels/controls";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "range";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-range-root] input { min-height: 44px; }",
);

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
    <div data-range-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <RangeSlider
        label={label}
        min={min}
        max={max}
        step={step}
        defaultValue={defaultValue}
        disabled={disabled}
        onChange={onChange}
      />
    </div>
  );
}
