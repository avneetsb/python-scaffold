import { DsSurface, type DsSurfaceProps } from "../surface";

export type MegaMenusProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Mega menus — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function MegaMenus(props: MegaMenusProps) {
  return <DsSurface component="mega-menus" label="Mega menus" {...props} />;
}
