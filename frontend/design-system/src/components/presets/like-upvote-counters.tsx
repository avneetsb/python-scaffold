import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "like";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-like-root] button { min-height: 44px; min-width: 44px; }",
);

/** The count after a like is toggled: liking adds one, unliking removes one, and it never goes below zero. */
export function toggledCount(count: number, liked: boolean): { count: number; liked: boolean } {
  const base = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  return liked ? { count: Math.max(0, base - 1), liked: false } : { count: base + 1, liked: true };
}

export interface LikeUpvoteCountersProps {
  initialCount?: number;
  initiallyLiked?: boolean;
  onToggle?: (liked: boolean, count: number) => void;
}

/** LikeUpvoteCounters: a toggle with a count; pressing it again undoes the like and the count follows (ADR-0014). */
export function LikeUpvoteCounters({
  initialCount = 12,
  initiallyLiked = false,
  onToggle,
}: LikeUpvoteCountersProps) {
  const [state, setState] = useState({ count: initialCount, liked: initiallyLiked });
  return (
    <div data-like-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <button
        type="button"
        aria-pressed={state.liked}
        onClick={() => {
          const next = toggledCount(state.count, state.liked);
          setState(next);
          onToggle?.(next.liked, next.count);
        }}
      >
        Like ({state.count})
      </button>
    </div>
  );
}
