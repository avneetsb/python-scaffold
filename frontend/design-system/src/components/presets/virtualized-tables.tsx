import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "virtualized";
const CONTAINER_CSS = [
  "[data-virtualized-tables-root] [role=row] { font-size: var(--ds-text-sm); padding-inline: 8px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-virtualized-tables-root] [role=row] { padding-inline: 12px; }",
  ),
].join("\n");

/** The first and last row indexes to draw for a viewport: the visible rows plus an overscan on each side, clamped to the table. */
export function visibleWindow(
  scrollTop: number,
  viewportHeight: number,
  rowHeight: number,
  total: number,
  overscan = 2,
): { start: number; end: number } {
  if (
    total <= 0 ||
    rowHeight <= 0 ||
    !Number.isFinite(scrollTop) ||
    !Number.isFinite(viewportHeight)
  )
    return { start: 0, end: 0 };
  const first = Math.floor(Math.max(0, scrollTop) / rowHeight);
  const count = Math.ceil(Math.max(0, viewportHeight) / rowHeight);
  const start = Math.max(0, first - overscan);
  const end = Math.min(total, first + count + overscan);
  return { start, end };
}

export interface VirtualizedTablesProps {
  rows?: number;
  scrollTop?: number;
  viewportHeight?: number;
  rowHeight?: number;
  label?: string;
  loading?: boolean;
  error?: string;
}

/** VirtualizedTables: a long table that draws only the rows on screen, so thousands of rows stay responsive; with no records it says so (ADR-0014). */
export function VirtualizedTables({
  rows = 10000,
  scrollTop = 0,
  viewportHeight = 200,
  rowHeight = 20,
  label = "Records",
  loading = false,
  error,
}: VirtualizedTablesProps) {
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading records…</p>;
  else if (rows <= 0) content = <p aria-label={label}>No records.</p>;
  else {
    const { start, end } = visibleWindow(scrollTop, viewportHeight, rowHeight, rows);
    content = (
      <div
        role="table"
        aria-label={label}
        aria-rowcount={rows}
        data-window={`${start}-${end}`}
        style={{ height: viewportHeight, overflowY: "auto" }}
      >
        <div style={{ height: rows * rowHeight, position: "relative" }}>
          {Array.from({ length: end - start }, (_, k) => start + k).map((i) => (
            <div
              key={i}
              role="row"
              aria-rowindex={i + 1}
              style={{ position: "absolute", top: i * rowHeight, height: rowHeight }}
            >
              Row {i + 1}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      data-virtualized-tables-root
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        color: "var(--ds-text)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      {content}
    </div>
  );
}
