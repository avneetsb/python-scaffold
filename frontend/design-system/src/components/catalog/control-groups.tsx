import { Checkbox, Slider, Switch } from "../kernels/controls";
import { containerRule } from "../kernels/responsive";
import { DsSurface, type DsSurfaceProps } from "../surface";

const CONTAINER_NAME = "control-groups";
const CONTAINER_CSS = [
  "[data-cg-root] .ds-cg-body { display: grid; gap: var(--ds-space-3); justify-items: start; }",
  "[data-cg-root] label { display: inline-flex; align-items: center; min-height: 44px; }",
  '[data-cg-root] input[type="range"] { min-height: 44px; }',
  containerRule(CONTAINER_NAME, "md", "[data-cg-root] .ds-cg-body { gap: var(--ds-space-4); }"),
].join("\n");

export interface ControlGroupsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Surface title and group name; defaults to "Control groups". */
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
 * surface wrappers fall back to. The rows form one named group; each row's
 * label is at least 44 CSS px tall so the label is the pointer target. The
 * root is an inline-size container, so the row gap follows the container
 * width (md and up), not the viewport.
 */
export function ControlGroups({
  title,
  switchLabel = "Notifications",
  checkboxLabel = "Accept terms",
  sliderLabel = "Volume",
  sliderDefault = 40,
  ...surface
}: ControlGroupsProps) {
  const heading = title ?? "Control groups";
  return (
    <div data-cg-root="" style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <DsSurface component="control-groups" label={heading} {...surface}>
        <div className="ds-cg-body" role="group" aria-label={heading}>
          <Switch label={switchLabel} />
          <Checkbox label={checkboxLabel} />
          <Slider label={sliderLabel} defaultValue={sliderDefault} />
        </div>
      </DsSurface>
    </div>
  );
}
