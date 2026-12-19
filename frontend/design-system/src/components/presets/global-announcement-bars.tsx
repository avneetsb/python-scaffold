import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "announcement";
const CONTAINER_CSS = [
  "[data-announcement-root] [data-announcement] { display: flex; align-items: center; gap: var(--ds-space-3); padding: var(--ds-space-2) var(--ds-space-4); background: var(--ds-color-brand-50); color: var(--ds-text); border-bottom: 1px solid var(--ds-border); }",
  "[data-announcement-root] button { min-height: 44px; min-width: 44px; }",
  containerRule(
    "announcement",
    "md",
    "[data-announcement-root] [data-announcement] { padding: var(--ds-space-3) var(--ds-space-5); }",
  ),
].join("\n");

export interface GlobalAnnouncementBarsProps {
  message?: string;
  onDismiss?: () => void;
}

/** GlobalAnnouncementBars: a site-wide notice above the page, named Announcement; dismissing it hides it and reports the dismissal, and a blank message shows nothing (ADR-0014). */
export function GlobalAnnouncementBars({
  message = "New release: version 2 is live.",
  onDismiss,
}: GlobalAnnouncementBarsProps) {
  const [hidden, setHidden] = useState(false);
  if (hidden || message.trim() === "") return null;
  return (
    <div
      data-announcement-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <div role="region" aria-label="Announcement" data-announcement>
        <span>{message}</span>
        <button
          type="button"
          aria-label="Dismiss announcement"
          onClick={() => {
            setHidden(true);
            onDismiss?.();
          }}
        >
          ×
        </button>
      </div>
    </div>
  );
}
