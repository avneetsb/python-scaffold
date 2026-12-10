import { DsSurface, type DsSurfaceProps } from "../surface";

export type ActionMenusProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Action menus (kebab/meatball) — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ActionMenus(props: ActionMenusProps) {
  return <DsSurface component="action-menus" label="Action menus (kebab/meatball)" {...props} />;
}
