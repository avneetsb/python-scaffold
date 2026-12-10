import { DsSurface, type DsSurfaceProps } from "../surface";

export type RichTooltipsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Rich tooltips — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function RichTooltips(props: RichTooltipsProps) {
  return <DsSurface component="rich-tooltips" label="Rich tooltips" {...props} />;
}
