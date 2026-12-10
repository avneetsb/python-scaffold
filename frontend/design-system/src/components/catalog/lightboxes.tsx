import { DsSurface, type DsSurfaceProps } from "../surface";

export type LightboxesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Lightboxes — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Lightboxes(props: LightboxesProps) {
  return <DsSurface component="lightboxes" label="Lightboxes" {...props} />;
}
