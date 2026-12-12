import { CheckboxGroup } from "../kernels/controls";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "checkbox-group";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-group-root] label { padding-inline: 8px; }",
);

export interface CheckboxGroupsProps {
  label?: string;
  options?: ReadonlyArray<{ value: string; label: string; defaultChecked?: boolean }>;
  value?: readonly string[];
  disabled?: boolean;
  onChange?: (values: string[]) => void;
}

const DEFAULT_OPTIONS = [
  { value: "email", label: "Email", defaultChecked: true },
  { value: "sms", label: "SMS" },
  { value: "push", label: "Push" },
];

/** CheckboxGroups: several independent choices; onChange reports the full set of selected values; no options says so. */
export function CheckboxGroups({
  label = "Notify me by",
  options = DEFAULT_OPTIONS,
  value,
  disabled = false,
  onChange,
}: CheckboxGroupsProps) {
  if (options.length === 0) return <p aria-label={label}>No options available.</p>;
  return (
    <div data-group-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <CheckboxGroup
        label={label}
        options={options}
        value={value}
        disabled={disabled}
        onChange={onChange}
      />
    </div>
  );
}
