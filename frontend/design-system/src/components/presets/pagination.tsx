import { useState } from "react";

export interface PaginationProps {
  pageCount?: number;
  defaultPage?: number;
  page?: number;
  onPageChange?: (page: number) => void;
  label?: string;
}

/** Keeps a page number within 1 to pageCount, rounding fractions. */
export function clampPage(page: number, pageCount: number): number {
  if (pageCount < 1 || !Number.isFinite(page)) return 1;
  return Math.min(Math.max(1, Math.round(page)), pageCount);
}

/** Pagination: previous and next controls bounded by the page count (catalog, ADR-0014). */
export function Pagination({
  pageCount = 5,
  defaultPage = 1,
  page,
  onPageChange,
  label = "Pagination",
}: PaginationProps) {
  const [internal, setInternal] = useState(clampPage(defaultPage, pageCount));
  const current = clampPage(page ?? internal, pageCount);

  function go(next: number) {
    const target = clampPage(next, pageCount);
    if (page === undefined) setInternal(target);
    onPageChange?.(target);
  }

  return (
    <nav aria-label={label} className="ds-flex ds-items-center ds-gap-2">
      <button
        type="button"
        aria-label="Previous page"
        disabled={current <= 1}
        onClick={() => go(current - 1)}
      >
        ‹
      </button>
      <span aria-current="page" data-page>
        {current} of {pageCount}
      </span>
      <button
        type="button"
        aria-label="Next page"
        disabled={current >= pageCount}
        onClick={() => go(current + 1)}
      >
        ›
      </button>
    </nav>
  );
}
