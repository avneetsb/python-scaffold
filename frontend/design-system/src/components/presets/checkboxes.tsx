import { Checkbox } from "../kernels/controls";

export interface CheckboxesProps {
  label?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
}

/** Checkboxes: a single on/off choice with a label (catalog, ADR-0014). */
export function Checkboxes({
  label = "Accept terms",
  checked,
  defaultChecked = false,
  disabled = false,
  onChange,
}: CheckboxesProps) {
  return (
    <Checkbox
      label={label}
      checked={checked}
      defaultChecked={defaultChecked}
      disabled={disabled}
      onChange={onChange}
    />
  );
}
