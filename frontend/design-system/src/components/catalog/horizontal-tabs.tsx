import { DsSurface, type DsSurfaceProps } from "../surface";

export type HorizontalTabsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Horizontal tabs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function HorizontalTabs(props: HorizontalTabsProps) {
  return <DsSurface component="horizontal-tabs" label="Horizontal tabs" {...props} />;
}
