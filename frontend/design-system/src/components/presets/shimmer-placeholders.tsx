/** Shimmer block count kept within 1 to 8, rounding fractions; a non-finite value uses 1. */
export function shimmerBlocks(requested: number): number {
  if (!Number.isFinite(requested)) return 1;
  return Math.min(8, Math.max(1, Math.round(requested)));
}

export interface ShimmerPlaceholdersProps {
  blocks?: number;
  label?: string;
}

/** ShimmerPlaceholders: animated grey blocks standing in for a card while it loads; the count is bounded (ADR-0014). */
export function ShimmerPlaceholders({
  blocks = 2,
  label = "Loading card",
}: ShimmerPlaceholdersProps) {
  const count = shimmerBlocks(blocks);
  return (
    <div role="status" aria-busy="true" aria-label={label} data-blocks={count}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="ds-skeleton ds-h-4 ds-rounded" />
      ))}
    </div>
  );
}
