import { DsSurface, type DsSurfaceProps } from "../surface";

export type RadioButtonsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Radio buttons — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function RadioButtons(props: RadioButtonsProps) {
  return <DsSurface component="radio-buttons" label="Radio buttons" {...props} />;
}
