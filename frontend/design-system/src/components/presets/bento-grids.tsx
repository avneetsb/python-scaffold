import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "bento";
const CONTAINER_CSS = [
  "[data-bento-root] ul { display: grid; gap: 8px; list-style: none; margin: 0; padding: 0; grid-template-columns: minmax(0, 1fr); }",
  "[data-bento-root] li { min-height: 44px; grid-column: span 1; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-bento-root] ul { grid-template-columns: repeat(var(--bento-columns, 4), minmax(0, 1fr)); } [data-bento-root] li { grid-column: span var(--bento-span, 1); }",
  ),
].join("\n");

/** A tile's column span kept between 1 and the number of columns; a non-finite span is 1. */
export function tileSpan(span: number, columns: number): number {
  if (!Number.isFinite(span) || columns < 1) return 1;
  return Math.min(columns, Math.max(1, Math.round(span)));
}

export interface BentoGridsProps {
  tiles?: ReadonlyArray<{ id: string; label: string; span: number }>;
  columns?: number;
  loading?: boolean;
  error?: string;
}

/**
 * BentoGrids: tiles of mixed widths in one grid. Each tile's span is bounded by the column count so no tile overflows.
 * Narrow containers stack the tiles in one column; from 640 CSS pixels the tiles take their spans (ADR-0014).
 */
export function BentoGrids({
  tiles = [
    { id: "wide", label: "Overview", span: 2 },
    { id: "small", label: "Alerts", span: 1 },
    { id: "full", label: "Summary", span: 3 },
  ],
  columns = 4,
  loading = false,
  error,
}: BentoGridsProps) {
  const count = Math.max(1, Math.round(Number.isFinite(columns) ? columns : 4));
  return (
    <div data-bento-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      {error ? (
        <p role="alert">{error}</p>
      ) : loading ? (
        <p role="status" aria-live="polite">
          Loading tiles
        </p>
      ) : tiles.length === 0 ? (
        <p>No tiles to show.</p>
      ) : (
        <ul
          aria-label="Overview tiles"
          style={{
            ["--bento-columns" as string]: count,
          }}
        >
          {tiles.map((tile) => (
            <li
              key={tile.id}
              data-span={tileSpan(tile.span, count)}
              style={{ ["--bento-span" as string]: tileSpan(tile.span, count) }}
            >
              {tile.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
