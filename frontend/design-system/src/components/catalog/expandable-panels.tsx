import { DsSurface, type DsSurfaceProps } from "../surface";

export type ExpandablePanelsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Expandable panels — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ExpandablePanels(props: ExpandablePanelsProps) {
  return <DsSurface component="expandable-panels" label="Expandable panels" {...props} />;
}
