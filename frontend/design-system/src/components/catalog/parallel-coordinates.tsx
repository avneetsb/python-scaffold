import { DsSurface, type DsSurfaceProps } from "../surface";

export type ParallelCoordinatesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Parallel coordinates — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ParallelCoordinates(props: ParallelCoordinatesProps) {
  return <DsSurface component="parallel-coordinates" label="Parallel coordinates" {...props} />;
}
