import { DsSurface, type DsSurfaceProps } from "../surface";

export type LikeUpvoteCountersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Like/Upvote counters — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function LikeUpvoteCounters(props: LikeUpvoteCountersProps) {
  return <DsSurface component="like-upvote-counters" label="Like/Upvote counters" {...props} />;
}
