import { DsSurface, type DsSurfaceProps } from "../surface";

export type VerticalDividersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Vertical dividers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function VerticalDividers(props: VerticalDividersProps) {
  return <DsSurface component="vertical-dividers" label="Vertical dividers" {...props} />;
}
