import { useState } from "react";

export interface LoadMoreButtonsProps {
  hasMore?: boolean;
  loadPage?: () => Promise<void> | void;
  label?: string;
}

/** LoadMoreButtons: fetches the next page on request; it disables while loading and disappears when there is nothing more (ADR-0014). */
export function LoadMoreButtons({
  hasMore = true,
  loadPage,
  label = "Load more",
}: LoadMoreButtonsProps) {
  const [loading, setLoading] = useState(false);
  if (!hasMore) return null;

  async function onClick() {
    setLoading(true);
    try {
      await loadPage?.();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button type="button" disabled={loading} aria-busy={loading} onClick={onClick}>
      {loading ? "Loading…" : label}
    </button>
  );
}
