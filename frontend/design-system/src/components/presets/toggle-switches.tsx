import { Switch } from "../kernels/controls";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "switch";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-switch-root] button, [data-switch-root] input { min-height: 44px; }",
);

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
  return (
    <div data-switch-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <Switch checked={checked} defaultChecked={defaultChecked} onChange={onChange} id={id} />
    </div>
  );
}
