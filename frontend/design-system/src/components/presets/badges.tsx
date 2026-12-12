import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "badges";
const CONTAINER_CSS = [
  "[data-badges-root] [data-count] { display: inline-flex; align-items: center; justify-content: center; border-radius: var(--ds-radius-full); background: var(--ds-color-brand-600); color: var(--ds-color-neutral-0); font-weight: var(--ds-weight-semibold); line-height: 1; min-width: 1.25rem; height: 1.25rem; padding: 0 0.375rem; font-size: var(--ds-text-xs); }",
  '[data-theme="dark"] [data-badges-root] [data-count] { background: var(--ds-color-brand-400); color: var(--ds-color-neutral-900); }',
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-badges-root] [data-count] { min-width: 1.5rem; height: 1.5rem; padding: 0 0.5rem; font-size: var(--ds-text-sm); }",
  ),
].join("\n");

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
    <div data-badges-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <span role="img" aria-label={`${label}: ${text}`} data-count={text}>
        {text}
      </span>
    </div>
  );
}
