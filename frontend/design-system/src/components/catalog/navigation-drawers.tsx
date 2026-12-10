import { DsSurface, type DsSurfaceProps } from "../surface";

export type NavigationDrawersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Navigation drawers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function NavigationDrawers(props: NavigationDrawersProps) {
  return <DsSurface component="navigation-drawers" label="Navigation drawers" {...props} />;
}
