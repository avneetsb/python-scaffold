import { DsSurface, type DsSurfaceProps } from "../surface";

export type DragAndDropDropzonesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Drag-and-drop dropzones — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function DragAndDropDropzones(props: DragAndDropDropzonesProps) {
  return (
    <DsSurface component="drag-and-drop-dropzones" label="Drag-and-drop dropzones" {...props} />
  );
}
