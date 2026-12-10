import { DsSurface, type DsSurfaceProps } from "../surface";

export type ColorPickersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Color pickers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ColorPickers(props: ColorPickersProps) {
  return <DsSurface component="color-pickers" label="Color pickers" {...props} />;
}
