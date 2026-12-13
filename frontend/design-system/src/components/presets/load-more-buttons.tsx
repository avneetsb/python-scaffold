import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "loadmore";
const CONTAINER_CSS = [
  "[data-load-more-root] button { min-height: 44px; min-width: 44px; width: 100%; }",
  "[data-load-more-root] button:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-load-more-root] button { width: auto; min-width: 176px; margin-inline: auto; display: block; padding-inline: 16px; }",
  ),
].join("\n");

export interface LoadMoreButtonsProps {
  hasMore?: boolean;
  loadPage?: () => Promise<void> | void;
  label?: string;
}

/**
 * LoadMoreButtons: an explicit control that fetches the next page on request. It is disabled and marked busy while the
 * page loads, shows an alert when the request fails so the reader can try again, and is removed when nothing is left.
 */
export function LoadMoreButtons({
  hasMore = true,
  loadPage,
  label = "Load more",
}: LoadMoreButtonsProps) {
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!hasMore) return null;

  async function onClick() {
    setLoading(true);
    setFailed(false);
    try {
      await loadPage?.();
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      data-load-more-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <button type="button" disabled={loading} aria-busy={loading} onClick={onClick}>
        {loading ? "Loading…" : label}
      </button>
      {failed ? <p role="alert">Could not load more.</p> : null}
    </div>
  );
}
