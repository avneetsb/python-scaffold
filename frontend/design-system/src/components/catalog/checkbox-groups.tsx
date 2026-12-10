import { DsSurface, type DsSurfaceProps } from "../surface";

export type CheckboxGroupsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Checkbox groups — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function CheckboxGroups(props: CheckboxGroupsProps) {
  return <DsSurface component="checkbox-groups" label="Checkbox groups" {...props} />;
}
