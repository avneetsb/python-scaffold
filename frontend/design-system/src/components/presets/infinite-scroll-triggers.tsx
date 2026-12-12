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
  onLoad?: () => void;
}

/** InfiniteScrollTriggers: a sentinel that asks for the next page when the reader nears the end of the list (ADR-0014). */
export function InfiniteScrollTriggers({
  scrollTop = 0,
  viewport = 400,
  total = 500,
  threshold = 100,
  hasMore = true,
  onLoad,
}: InfiniteScrollTriggersProps) {
  if (shouldLoadMore(scrollTop, viewport, total, threshold, hasMore)) onLoad?.();
  return (
    <div
      role="status"
      aria-live="polite"
      data-loading={shouldLoadMore(scrollTop, viewport, total, threshold, hasMore)}
    />
  );
}
