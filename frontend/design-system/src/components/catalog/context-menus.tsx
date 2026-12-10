import { DsSurface, type DsSurfaceProps } from "../surface";

export type ContextMenusProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Context menus — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ContextMenus(props: ContextMenusProps) {
  return <DsSurface component="context-menus" label="Context menus" {...props} />;
}
