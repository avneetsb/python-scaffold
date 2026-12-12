/** Badge text: exact up to 99, then "99+"; zero or less is hidden, so an empty badge is never drawn. */
export function badgeText(count: number): string | null {
  if (!Number.isFinite(count) || count <= 0) return null;
  return count > 99 ? "99+" : String(Math.floor(count));
}

export interface BadgesProps {
  count?: number;
  label?: string;
}

/** Badges: a small count attached to a control; capped at 99+ and hidden at zero (ADR-0014). */
export function Badges({ count = 4, label = "Unread" }: BadgesProps) {
  const text = badgeText(count);
  if (text === null) return null;
  return (
    <span aria-label={`${label}: ${text}`} data-count={text}>
      {text}
    </span>
  );
}
