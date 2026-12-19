import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "notification-dots";
const CONTAINER_CSS = [
  "[data-notification-dots-root] [data-count] { display: inline-flex; align-items: center; justify-content: center; border-radius: var(--ds-radius-full); background: var(--ds-color-danger-600); color: var(--ds-color-neutral-0); font-weight: var(--ds-weight-semibold); line-height: 1; min-width: 1rem; height: 1rem; padding: 0 0.25rem; font-size: var(--ds-text-xs); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-notification-dots-root] [data-count] { min-width: 1.25rem; height: 1.25rem; padding: 0 0.375rem; font-size: var(--ds-text-sm); }",
  ),
].join("\n");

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
    <div
      data-notification-dots-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <span role="img" aria-label={`${label}: ${text}`} data-count={text}>
        {text}
      </span>
    </div>
  );
}
