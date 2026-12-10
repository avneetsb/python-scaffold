import { DsSurface, type DsSurfaceProps } from "../surface";

export type AvatarGroupsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Avatar groups — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function AvatarGroups(props: AvatarGroupsProps) {
  return <DsSurface component="avatar-groups" label="Avatar groups" {...props} />;
}
