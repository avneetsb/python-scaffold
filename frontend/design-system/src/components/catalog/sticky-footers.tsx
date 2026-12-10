import { DsSurface, type DsSurfaceProps } from "../surface";

export type StickyFootersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Sticky footers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function StickyFooters(props: StickyFootersProps) {
  return <DsSurface component="sticky-footers" label="Sticky footers" {...props} />;
}
