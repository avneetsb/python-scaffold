import { DsSurface, type DsSurfaceProps } from "../surface";

export type StickyHeadersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Sticky headers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function StickyHeaders(props: StickyHeadersProps) {
  return <DsSurface component="sticky-headers" label="Sticky headers" {...props} />;
}
