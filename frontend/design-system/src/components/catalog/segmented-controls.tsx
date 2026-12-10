import { DsSurface, type DsSurfaceProps } from "../surface";

export type SegmentedControlsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Segmented controls — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function SegmentedControls(props: SegmentedControlsProps) {
  return <DsSurface component="segmented-controls" label="Segmented controls" {...props} />;
}
