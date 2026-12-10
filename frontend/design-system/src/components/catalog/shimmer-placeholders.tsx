import { DsSurface, type DsSurfaceProps } from "../surface";

export type ShimmerPlaceholdersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Shimmer placeholders — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ShimmerPlaceholders(props: ShimmerPlaceholdersProps) {
  return <DsSurface component="shimmer-placeholders" label="Shimmer placeholders" {...props} />;
}
