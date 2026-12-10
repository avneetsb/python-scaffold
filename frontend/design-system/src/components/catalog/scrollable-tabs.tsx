import { DsSurface, type DsSurfaceProps } from "../surface";

export type ScrollableTabsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Scrollable tabs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ScrollableTabs(props: ScrollableTabsProps) {
  return <DsSurface component="scrollable-tabs" label="Scrollable tabs" {...props} />;
}
