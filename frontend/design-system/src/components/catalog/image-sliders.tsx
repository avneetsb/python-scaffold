import { DsSurface, type DsSurfaceProps } from "../surface";

export type ImageSlidersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Image sliders — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ImageSliders(props: ImageSlidersProps) {
  return <DsSurface component="image-sliders" label="Image sliders" {...props} />;
}
