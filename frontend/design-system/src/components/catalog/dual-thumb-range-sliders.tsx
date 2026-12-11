import { DsSurface, type DsSurfaceProps } from "../surface";

export type DualThumbRangeSlidersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Dual-thumb range sliders — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function DualThumbRangeSliders(props: DualThumbRangeSlidersProps) {
  return (
    <DsSurface component="dual-thumb-range-sliders" label="Dual-thumb range sliders" {...props} />
  );
}
