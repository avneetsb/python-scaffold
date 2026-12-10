import { DsSurface, type DsSurfaceProps } from "../surface";

export type BottomNavigationBarsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Bottom navigation bars — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function BottomNavigationBars(props: BottomNavigationBarsProps) {
  return <DsSurface component="bottom-navigation-bars" label="Bottom navigation bars" {...props} />;
}
