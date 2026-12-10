import { DsSurface, type DsSurfaceProps } from "../surface";

export type WatermarksProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Watermarks — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Watermarks(props: WatermarksProps) {
  return <DsSurface component="watermarks" label="Watermarks" {...props} />;
}
