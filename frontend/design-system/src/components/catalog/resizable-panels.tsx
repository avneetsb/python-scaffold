import { DsSurface, type DsSurfaceProps } from "../surface";

export type ResizablePanelsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Resizable panels — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ResizablePanels(props: ResizablePanelsProps) {
  return <DsSurface component="resizable-panels" label="Resizable panels" {...props} />;
}
