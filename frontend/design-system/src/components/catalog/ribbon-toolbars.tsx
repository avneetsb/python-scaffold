import { DsSurface, type DsSurfaceProps } from "../surface";

export type RibbonToolbarsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Ribbon toolbars — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function RibbonToolbars(props: RibbonToolbarsProps) {
  return <DsSurface component="ribbon-toolbars" label="Ribbon toolbars" {...props} />;
}
