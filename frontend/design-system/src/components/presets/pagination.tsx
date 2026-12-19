import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "pagination";
const CONTAINER_CSS = [
  "[data-pagination-root] button { min-height: 44px; min-width: 44px; }",
  "[data-pagination-root] button:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  "[data-pagination-root] [data-pagination-list] { display: none; list-style: none; margin: 0; padding: 0; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-pagination-root] [data-pagination-list] { display: flex; gap: 4px; }",
  ),
].join("\n");

export interface PaginationProps {
  pageCount?: number;
  defaultPage?: number;
  page?: number;
  onPageChange?: (page: number) => void;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
}

/** Keeps a page number within 1 to pageCount, rounding fractions. */
export function clampPage(page: number, pageCount: number): number {
  if (pageCount < 1 || !Number.isFinite(page)) return 1;
  return Math.min(Math.max(1, Math.round(page)), pageCount);
}

/**
 * The page numbers to show: every page when there are seven or fewer, otherwise the first and last pages and the
 * pages around the current one, with "gap" where pages are skipped (GOV.UK: replace skipped pages with an ellipsis). Pure.
 */
export function pageWindow(current: number, count: number): Array<number | "gap"> {
  if (count < 1) return [];
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const at = clampPage(current, count);
  const shown = [...new Set([1, count, at - 1, at, at + 1])]
    .filter((p) => p >= 1 && p <= count)
    .sort((a, b) => a - b);
  const out: Array<number | "gap"> = [];
  shown.forEach((p, i) => {
    const previous = shown[i - 1];
    if (previous !== undefined && p - previous > 1) out.push("gap");
    out.push(p);
  });
  return out;
}

/**
 * Pagination: previous and next controls, numbered pages with the current one marked aria-current="page", and an
 * "N of M" summary that stays visible at every width. Below md only the controls and the summary show.
 */
export function Pagination({
  pageCount = 5,
  defaultPage = 1,
  page,
  onPageChange,
  label = "Pagination",
  disabled = false,
  loading = false,
}: PaginationProps) {
  const [internal, setInternal] = useState(clampPage(defaultPage, pageCount));
  const current = clampPage(page ?? internal, pageCount);

  function go(next: number) {
    const target = clampPage(next, pageCount);
    if (page === undefined) setInternal(target);
    onPageChange?.(target);
  }

  if (pageCount < 1)
    return (
      <div
        data-pagination-root
        style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
      >
        <style>{CONTAINER_CSS}</style>
        <nav aria-label={label}>
          <p>No pages.</p>
        </nav>
      </div>
    );

  const locked = disabled || loading;
  return (
    <div
      data-pagination-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <nav aria-label={label} className="ds-flex ds-items-center ds-gap-2">
        <button
          type="button"
          aria-label="Previous page"
          disabled={locked || current <= 1}
          onClick={() => go(current - 1)}
        >
          ‹
        </button>
        <ol data-pagination-list>
          {pageWindow(current, pageCount).map((entry, i) =>
            entry === "gap" ? (
              <li key={`gap-${i}`} aria-hidden="true">
                …
              </li>
            ) : (
              <li key={entry}>
                <button
                  type="button"
                  aria-label={`Page ${entry}`}
                  aria-current={entry === current ? "page" : undefined}
                  disabled={locked}
                  onClick={() => go(entry)}
                >
                  {entry}
                </button>
              </li>
            ),
          )}
        </ol>
        <span data-page>
          {current} of {pageCount}
        </span>
        <button
          type="button"
          aria-label="Next page"
          disabled={locked || current >= pageCount}
          onClick={() => go(current + 1)}
        >
          ›
        </button>
      </nav>
      {loading ? <p role="status">Loading page…</p> : null}
    </div>
  );
}
