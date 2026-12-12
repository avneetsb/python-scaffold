import { SegmentedControl } from "../kernels/controls";

export interface SegmentedControlsProps {
  options?: ReadonlyArray<{ value: string; label: string }>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  label?: string;
}

const DEFAULT_OPTIONS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

/** SegmentedControls: one choice from a short set shown as connected segments; no options says so (kernel control, ADR-0014). */
export function SegmentedControls({
  options = DEFAULT_OPTIONS,
  value,
  defaultValue,
  onChange,
  disabled = false,
  label = "Range",
}: SegmentedControlsProps) {
  if (options.length === 0) return <p aria-label={label}>No options available.</p>;
  return (
    <SegmentedControl
      options={options}
      value={value}
      defaultValue={defaultValue ?? options[0]?.value}
      onChange={onChange}
      disabled={disabled}
      label={label}
    />
  );
}
