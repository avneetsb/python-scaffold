import { DsSurface, type DsSurfaceProps } from "../surface";

export type DropdownMenusProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Dropdown menus — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function DropdownMenus(props: DropdownMenusProps) {
  return <DsSurface component="dropdown-menus" label="Dropdown menus" {...props} />;
}
