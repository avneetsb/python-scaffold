import { DsSurface, type DsSurfaceProps } from "../surface";

export type AspectRatioBoxesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Aspect ratio boxes — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function AspectRatioBoxes(props: AspectRatioBoxesProps) {
  return <DsSurface component="aspect-ratio-boxes" label="Aspect ratio boxes" {...props} />;
}
