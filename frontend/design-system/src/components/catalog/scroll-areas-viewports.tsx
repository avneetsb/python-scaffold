import { DsSurface, type DsSurfaceProps } from "../surface";

export type ScrollAreasViewportsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Scroll areas/Viewports — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ScrollAreasViewports(props: ScrollAreasViewportsProps) {
  return <DsSurface component="scroll-areas-viewports" label="Scroll areas/Viewports" {...props} />;
}
