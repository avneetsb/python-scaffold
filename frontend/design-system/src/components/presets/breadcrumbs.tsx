export interface BreadcrumbsProps {
  items?: readonly string[];
  label?: string;
  onSelect?: (index: number) => void;
}

/** Breadcrumbs: the trail to the current page. Earlier items are buttons; the last is the current page. */
export function Breadcrumbs({
  items = ["Home", "Catalog", "Charts"],
  label = "Breadcrumb",
  onSelect,
}: BreadcrumbsProps) {
  if (items.length === 0) {
    return (
      <nav aria-label={label}>
        <p>No location set.</p>
      </nav>
    );
  }
  return (
    <nav aria-label={label}>
      <ol className="ds-flex ds-flex-wrap ds-gap-1">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${index}-${item}`} className="ds-flex ds-items-center ds-gap-1">
              {last ? (
                <span aria-current="page">{item}</span>
              ) : (
                <button type="button" onClick={() => onSelect?.(index)}>
                  {item}
                </button>
              )}
              {last ? null : <span aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
