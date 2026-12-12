import { Switch } from "../kernels/controls";

export interface ToggleSwitchesProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  id?: string;
}

/** ToggleSwitches: an on and off control for a setting that takes effect at once (kernel control, ADR-0014). */
export function ToggleSwitches({
  checked,
  defaultChecked = false,
  onChange,
  id,
}: ToggleSwitchesProps) {
  return <Switch checked={checked} defaultChecked={defaultChecked} onChange={onChange} id={id} />;
}
