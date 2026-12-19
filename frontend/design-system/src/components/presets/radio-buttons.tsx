import { RadioGroup } from "../kernels/controls";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "radio";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-radio-root] label { padding-inline: 8px; }",
);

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
    <div data-radio-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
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
    </div>
  );
}
