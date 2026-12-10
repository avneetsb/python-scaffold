import { DsSurface, type DsSurfaceProps } from "../surface";

export type TooltipsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Tooltips — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Tooltips(props: TooltipsProps) {
  return <DsSurface component="tooltips" label="Tooltips" {...props} />;
}
