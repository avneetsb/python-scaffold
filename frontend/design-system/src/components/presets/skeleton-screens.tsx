import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "skeleton";
const CONTAINER_CSS = [
  "[data-skeleton-root] [data-skeleton] { display: flex; flex-direction: column; gap: var(--ds-space-2); }",
  "[data-skeleton-root] [data-skeleton-line]:last-child { width: 60%; }",
  containerRule(
    "skeleton",
    "md",
    "[data-skeleton-root] [data-skeleton] { gap: var(--ds-space-3); }",
  ),
].join("\n");

/** Placeholder line count kept within 1 to 12, rounding fractions; a non-finite value uses 1. */
export function skeletonLines(requested: number): number {
  if (!Number.isFinite(requested)) return 1;
  return Math.min(12, Math.max(1, Math.round(requested)));
}

export interface SkeletonScreensProps {
  lines?: number;
  label?: string;
}

/** SkeletonScreens: static grey placeholder lines shown while content loads, announced as busy; the line count is bounded and the last line is shorter (ADR-0014). */
export function SkeletonScreens({ lines = 3, label = "Loading content" }: SkeletonScreensProps) {
  const count = skeletonLines(lines);
  return (
    <div data-skeleton-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <div role="status" aria-busy="true" aria-label={label} data-lines={count} data-skeleton>
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="ds-h-3 ds-rounded ds-skeleton-bg" data-skeleton-line />
        ))}
      </div>
    </div>
  );
}
