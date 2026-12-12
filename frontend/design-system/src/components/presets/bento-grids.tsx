/** A tile's column span kept between 1 and the number of columns; a non-finite span is 1. */
export function tileSpan(span: number, columns: number): number {
  if (!Number.isFinite(span) || columns < 1) return 1;
  return Math.min(columns, Math.max(1, Math.round(span)));
}

export interface BentoGridsProps {
  tiles?: ReadonlyArray<{ id: string; label: string; span: number }>;
  columns?: number;
}

/** BentoGrids: tiles of mixed sizes in one grid; each tile's span is bounded by the grid so no tile overflows; no tiles says so (ADR-0014). */
export function BentoGrids({
  tiles = [
    { id: "wide", label: "Overview", span: 2 },
    { id: "small", label: "Alerts", span: 1 },
    { id: "huge", label: "Trend", span: 9 },
  ],
  columns = 3,
}: BentoGridsProps) {
  if (tiles.length === 0) return <p aria-label="Summary">No tiles to show.</p>;
  return (
    <div
      role="list"
      aria-label="Summary"
      style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {tiles.map((t) => (
        <div
          role="listitem"
          key={t.id}
          data-span={tileSpan(t.span, columns)}
          style={{ gridColumn: `span ${tileSpan(t.span, columns)}` }}
        >
          {t.label}
        </div>
      ))}
    </div>
  );
}
