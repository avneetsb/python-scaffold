import { Checkbox, Slider, Switch } from "../kernels/controls";
import { DsSurface, type DsSurfaceProps } from "../surface";

export interface ControlGroupsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Surface title; defaults to "Control groups". */
  title?: string;
  /** Label of the switch row. */
  switchLabel?: string;
  /** Label of the checkbox row. */
  checkboxLabel?: string;
  /** Label of the slider row. */
  sliderLabel?: string;
  /** Initial slider value. */
  sliderDefault?: number;
}

/**
 * ControlGroups — design-system catalog component composing the control
 * kernels.
 *
 * The body renders real Switch/Checkbox/Slider kernel widgets with their
 * genuine behaviour and ARIA semantics, not the placeholder body the uniform
 * surface wrappers fall back to.
 */
export function ControlGroups({
  title,
  switchLabel = "Notifications",
  checkboxLabel = "Accept terms",
  sliderLabel = "Volume",
  sliderDefault = 40,
  ...surface
}: ControlGroupsProps) {
  return (
    <DsSurface component="control-groups" label={title ?? "Control groups"} {...surface}>
      <div style={{ display: "grid", gap: "var(--ds-space-3)", justifyItems: "start" }}>
        <Switch label={switchLabel} />
        <Checkbox label={checkboxLabel} />
        <Slider label={sliderLabel} defaultValue={sliderDefault} />
      </div>
    </DsSurface>
  );
}
