import { DsSurface, type DsSurfaceProps } from "../surface";

export type VerticalTabsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Vertical tabs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function VerticalTabs(props: VerticalTabsProps) {
  return <DsSurface component="vertical-tabs" label="Vertical tabs" {...props} />;
}
