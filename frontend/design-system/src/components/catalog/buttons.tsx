import { DsSurface, type DsSurfaceProps } from "../surface";

export type ButtonsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Buttons — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Buttons(props: ButtonsProps) {
  return <DsSurface component="buttons" label="Buttons" {...props} />;
}
