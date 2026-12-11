import { DsSurface, type DsSurfaceProps } from "../surface";

export type CollapsibleNavigationRailsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Collapsible navigation rails — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function CollapsibleNavigationRails(props: CollapsibleNavigationRailsProps) {
  return (
    <DsSurface
      component="collapsible-navigation-rails"
      label="Collapsible navigation rails"
      {...props}
    />
  );
}
