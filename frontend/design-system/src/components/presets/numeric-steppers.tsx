import { NumericStepper } from "../kernels/controls";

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
  );
}
