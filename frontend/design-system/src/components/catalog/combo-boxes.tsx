import { DsSurface, type DsSurfaceProps } from "../surface";

export type ComboBoxesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Combo boxes — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ComboBoxes(props: ComboBoxesProps) {
  return <DsSurface component="combo-boxes" label="Combo boxes" {...props} />;
}
