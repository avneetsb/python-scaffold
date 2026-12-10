import { DsSurface, type DsSurfaceProps } from "../surface";

export type ProgressTrackersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Progress trackers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ProgressTrackers(props: ProgressTrackersProps) {
  return <DsSurface component="progress-trackers" label="Progress trackers" {...props} />;
}
