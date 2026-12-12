import { RadioGroup } from "../kernels/controls";

export interface RadioButtonsProps {
  label?: string;
  name?: string;
  options?: ReadonlyArray<{ value: string; label: string }>;
  value?: string;
  defaultValue?: string;
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
  onChange?: (value: string) => void;
}

const DEFAULT_OPTIONS = [
  { value: "monthly", label: "Monthly" },
  { value: "annual", label: "Annual" },
];

/** RadioButtons: one choice from a set, in a labelled radio group; with no options it says so (catalog, ADR-0014). */
export function RadioButtons({
  label = "Billing period",
  name = "billing-period",
  options = DEFAULT_OPTIONS,
  value,
  defaultValue,
  disabled = false,
  orientation = "vertical",
  onChange,
}: RadioButtonsProps) {
  if (options.length === 0) return <p aria-label={label}>No options available.</p>;
  return (
    <RadioGroup
      label={label}
      name={name}
      options={options}
      value={value}
      defaultValue={defaultValue ?? options[0]?.value}
      disabled={disabled}
      orientation={orientation}
      onChange={onChange}
    />
  );
}
