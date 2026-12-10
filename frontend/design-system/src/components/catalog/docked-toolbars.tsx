import { DsSurface, type DsSurfaceProps } from "../surface";

export type DockedToolbarsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Docked toolbars — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function DockedToolbars(props: DockedToolbarsProps) {
  return <DsSurface component="docked-toolbars" label="Docked toolbars" {...props} />;
}
