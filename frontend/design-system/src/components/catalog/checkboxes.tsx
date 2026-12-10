import { DsSurface, type DsSurfaceProps } from "../surface";

export type CheckboxesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Checkboxes — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Checkboxes(props: CheckboxesProps) {
  return <DsSurface component="checkboxes" label="Checkboxes" {...props} />;
}
