import { DsSurface, type DsSurfaceProps } from "../surface";

export type ButtonGroupsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Button groups — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ButtonGroups(props: ButtonGroupsProps) {
  return <DsSurface component="button-groups" label="Button groups" {...props} />;
}
