import { useState } from "react";

export interface GlobalAnnouncementBarsProps {
  message?: string;
  onDismiss?: () => void;
}

/** GlobalAnnouncementBars: a site-wide notice above the page; dismissing it hides it and reports the dismissal (ADR-0014). */
export function GlobalAnnouncementBars({
  message = "New release: version 2 is live.",
  onDismiss,
}: GlobalAnnouncementBarsProps) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div role="region" aria-label="Announcement">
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
  );
}
