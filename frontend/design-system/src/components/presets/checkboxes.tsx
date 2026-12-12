import { Checkbox } from "../kernels/controls";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "checkbox";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-checkbox-root] label { padding-inline: 8px; }",
);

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
    <div data-checkbox-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <Checkbox
        label={label}
        checked={checked}
        defaultChecked={defaultChecked}
        disabled={disabled}
        onChange={onChange}
      />
    </div>
  );
}
