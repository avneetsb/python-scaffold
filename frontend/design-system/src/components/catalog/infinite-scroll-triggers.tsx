import { DsSurface, type DsSurfaceProps } from "../surface";

export type InfiniteScrollTriggersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Infinite scroll triggers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function InfiniteScrollTriggers(props: InfiniteScrollTriggersProps) {
  return (
    <DsSurface component="infinite-scroll-triggers" label="Infinite scroll triggers" {...props} />
  );
}
