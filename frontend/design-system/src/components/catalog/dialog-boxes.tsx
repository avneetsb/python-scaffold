import { DsSurface, type DsSurfaceProps } from "../surface";

export type DialogBoxesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Dialog boxes — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function DialogBoxes(props: DialogBoxesProps) {
  return <DsSurface component="dialog-boxes" label="Dialog boxes" {...props} />;
}
