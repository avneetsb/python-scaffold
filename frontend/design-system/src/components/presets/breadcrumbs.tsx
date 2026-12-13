import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "breadcrumbs";
const CONTAINER_CSS = [
  "[data-breadcrumbs-root] button { min-height: 44px; min-width: 44px; }",
  "[data-breadcrumbs-root] button:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-breadcrumbs-root] ol { flex-wrap: nowrap; gap: 12px; } [data-breadcrumbs-root] li { padding-inline: 4px; }",
  ),
].join("\n");

export interface BreadcrumbsProps {
  items?: readonly string[];
  label?: string;
  onSelect?: (index: number) => void;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

/**
 * Breadcrumbs: the trail to the current page inside a labelled navigation landmark (APG breadcrumb pattern).
 * Earlier items are buttons that report their index; the last item is the current page, marked aria-current="page".
 */
export function Breadcrumbs({
  items = ["Home", "Catalog", "Charts"],
  label = "Breadcrumb",
  onSelect,
  disabled = false,
  loading = false,
  error,
}: BreadcrumbsProps) {
  let content;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading location…</p>;
  else if (items.length === 0) content = <p>No location set.</p>;
  else
    content = (
      <ol className="ds-flex ds-flex-wrap ds-gap-1">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${index}-${item}`} className="ds-flex ds-items-center ds-gap-1">
              {last ? (
                <span aria-current="page">{item}</span>
              ) : (
                <button type="button" disabled={disabled} onClick={() => onSelect?.(index)}>
                  {item}
                </button>
              )}
              {last ? null : <span aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
    );

  return (
    <nav
      aria-label={label}
      data-breadcrumbs-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      {content}
    </nav>
  );
}
