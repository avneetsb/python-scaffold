import { DsSurface, type DsSurfaceProps } from "../surface";

export type HamburgerMenusProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Hamburger menus — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function HamburgerMenus(props: HamburgerMenusProps) {
  return <DsSurface component="hamburger-menus" label="Hamburger menus" {...props} />;
}
