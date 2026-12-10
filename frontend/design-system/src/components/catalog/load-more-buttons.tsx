import { DsSurface, type DsSurfaceProps } from "../surface";

export type LoadMoreButtonsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Load more buttons — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function LoadMoreButtons(props: LoadMoreButtonsProps) {
  return <DsSurface component="load-more-buttons" label="Load more buttons" {...props} />;
}
