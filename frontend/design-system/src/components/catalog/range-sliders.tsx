import { DsSurface, type DsSurfaceProps } from "../surface";

export type RangeSlidersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Range sliders — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function RangeSliders(props: RangeSlidersProps) {
  return <DsSurface component="range-sliders" label="Range sliders" {...props} />;
}
