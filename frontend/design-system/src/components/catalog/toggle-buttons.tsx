import { DsSurface, type DsSurfaceProps } from "../surface";

export type ToggleButtonsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Toggle buttons — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ToggleButtons(props: ToggleButtonsProps) {
  return <DsSurface component="toggle-buttons" label="Toggle buttons" {...props} />;
}
