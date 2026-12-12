import { NumericStepper } from "../kernels/controls";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "stepper";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-stepper-root] button { min-height: 44px; min-width: 44px; }",
);

export interface NumericSteppersProps {
  label?: string;
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  onChange?: (value: number) => void;
}

/** NumericSteppers: increase or decrease a whole number within bounds (catalog, ADR-0014). */
export function NumericSteppers({
  label = "Quantity",
  value,
  defaultValue = 1,
  min = 0,
  max = 99,
  step = 1,
  disabled = false,
  onChange,
}: NumericSteppersProps) {
  return (
    <div data-stepper-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <NumericStepper
        label={label}
        value={value}
        defaultValue={defaultValue}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onChange={onChange}
      />
    </div>
  );
}
