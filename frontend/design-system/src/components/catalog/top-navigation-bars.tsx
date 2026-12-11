import { DsSurface, type DsSurfaceProps } from "../surface";

export type TopNavigationBarsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Top navigation bars (navbars) — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function TopNavigationBars(props: TopNavigationBarsProps) {
  return (
    <DsSurface component="top-navigation-bars" label="Top navigation bars (navbars)" {...props} />
  );
}
