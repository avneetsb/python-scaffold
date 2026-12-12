/** Placeholder line count kept within 1 to 12, rounding fractions; a non-finite value uses 1. */
export function skeletonLines(requested: number): number {
  if (!Number.isFinite(requested)) return 1;
  return Math.min(12, Math.max(1, Math.round(requested)));
}

export interface SkeletonScreensProps {
  lines?: number;
  label?: string;
}

/** SkeletonScreens: grey placeholder lines shown while content loads; the line count is bounded (ADR-0014). */
export function SkeletonScreens({ lines = 3, label = "Loading content" }: SkeletonScreensProps) {
  const count = skeletonLines(lines);
  return (
    <div role="status" aria-busy="true" aria-label={label} data-lines={count}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="ds-h-3 ds-rounded ds-skeleton-bg" />
      ))}
    </div>
  );
}
