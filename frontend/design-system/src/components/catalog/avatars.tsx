import { DsSurface, type DsSurfaceProps } from "../surface";

export type AvatarsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Avatars — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Avatars(props: AvatarsProps) {
  return <DsSurface component="avatars" label="Avatars" {...props} />;
}
