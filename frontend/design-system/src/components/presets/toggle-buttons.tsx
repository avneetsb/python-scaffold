import { ToggleButton } from "../kernels/controls";

export interface ToggleButtonsProps {
  label?: string;
  pressed?: boolean;
  defaultPressed?: boolean;
  disabled?: boolean;
  onChange?: (pressed: boolean) => void;
}

/** ToggleButtons: a button that stays pressed until pressed again; the state is reported (kernel control, ADR-0014). */
export function ToggleButtons({
  label = "Bold",
  pressed,
  defaultPressed = false,
  disabled = false,
  onChange,
}: ToggleButtonsProps) {
  return (
    <ToggleButton
      pressed={pressed}
      defaultPressed={defaultPressed}
      disabled={disabled}
      onChange={onChange}
    >
      {label}
    </ToggleButton>
  );
}
