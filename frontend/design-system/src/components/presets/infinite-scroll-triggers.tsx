import { useEffect } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "infinitescroll";
const CONTAINER_CSS = [
  "[data-infinite-scroll-root] [role=status], [data-infinite-scroll-root] [role=alert] { min-height: 44px; display: flex; align-items: center; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-infinite-scroll-root] [role=status], [data-infinite-scroll-root] [role=alert] { justify-content: center; font-size: var(--ds-text-md); }",
  ),
].join("\n");

/** Whether more content should load: true when the reader is within the threshold of the bottom and more exists. */
export function shouldLoadMore(
  scrollTop: number,
  viewport: number,
  total: number,
  threshold: number,
  hasMore: boolean,
): boolean {
  if (
    !hasMore ||
    !Number.isFinite(scrollTop) ||
    !Number.isFinite(viewport) ||
    !Number.isFinite(total)
  )
    return false;
  return total - (scrollTop + viewport) <= threshold;
}

export interface InfiniteScrollTriggersProps {
  scrollTop?: number;
  viewport?: number;
  total?: number;
  threshold?: number;
  hasMore?: boolean;
  loading?: boolean;
  error?: string;
  onLoad?: () => void;
}

/**
 * InfiniteScrollTriggers: a status sentinel that asks for the next page once when the reader nears the end of the list.
 * It requests a page only from an effect, never during render. Loading, the end of the list and errors are announced
 * in a live region without moving focus.
 */
export function InfiniteScrollTriggers({
  scrollTop = 0,
  viewport = 400,
  total = 500,
  threshold = 100,
  hasMore = true,
  loading = false,
  error,
  onLoad,
}: InfiniteScrollTriggersProps) {
  const due = shouldLoadMore(scrollTop, viewport, total, threshold, hasMore);

  useEffect(() => {
    if (due && !loading && !error) onLoad?.();
  }, [due, loading, error, onLoad]);

  let message = "";
  let role: "status" | "alert" = "status";
  if (error) {
    message = error;
    role = "alert";
  } else if (loading) message = "Loading more…";
  else if (!hasMore && total === 0) message = "Nothing to show yet.";
  else if (!hasMore) message = "End of list.";

  return (
    <div
      data-infinite-scroll-root
      data-loading={due}
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        color: "var(--ds-text-muted)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      <div role={role} aria-live={role === "alert" ? "assertive" : "polite"}>
        {message}
      </div>
    </div>
  );
}
