/** The count shown on a dot: exact up to 99, then "99+"; zero or less shows nothing. */
export function dotLabel(count: number): string | null {
  if (!Number.isFinite(count) || count <= 0) return null;
  return count > 99 ? "99+" : String(Math.floor(count));
}

export interface NotificationDotsProps {
  count?: number;
  label?: string;
}

/** NotificationDots: a count of unread items; the count is capped so a large number cannot break the layout (ADR-0014). */
export function NotificationDots({ count = 3, label = "Notifications" }: NotificationDotsProps) {
  const text = dotLabel(count);
  if (text === null) return null;
  return (
    <span aria-label={`${label}: ${text}`} data-count={text}>
      {text}
    </span>
  );
}
