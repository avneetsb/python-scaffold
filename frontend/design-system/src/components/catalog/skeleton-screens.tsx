import { DsSurface, type DsSurfaceProps } from "../surface";

export type SkeletonScreensProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Skeleton screens — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function SkeletonScreens(props: SkeletonScreensProps) {
  return <DsSurface component="skeleton-screens" label="Skeleton screens" {...props} />;
}
