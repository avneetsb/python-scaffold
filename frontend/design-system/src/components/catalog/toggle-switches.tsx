import { DsSurface, type DsSurfaceProps } from "../surface";

export type ToggleSwitchesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Toggle switches — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ToggleSwitches(props: ToggleSwitchesProps) {
  return <DsSurface component="toggle-switches" label="Toggle switches" {...props} />;
}
