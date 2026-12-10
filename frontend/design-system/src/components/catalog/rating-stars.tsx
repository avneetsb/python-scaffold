import { DsSurface, type DsSurfaceProps } from "../surface";

export type RatingStarsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Rating stars — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function RatingStars(props: RatingStarsProps) {
  return <DsSurface component="rating-stars" label="Rating stars" {...props} />;
}
