import { DsSurface, type DsSurfaceProps } from "../surface";

export type GhostButtonsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Ghost buttons — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function GhostButtons(props: GhostButtonsProps) {
  return <DsSurface component="ghost-buttons" label="Ghost buttons" {...props} />;
}
