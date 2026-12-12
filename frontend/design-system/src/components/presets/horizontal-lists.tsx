export interface HorizontalListsProps {
  items?: readonly string[];
  emptyText?: string;
  label?: string;
}

/** HorizontalLists: items in a row with their count; an empty list says so instead of showing nothing (ADR-0014). */
export function HorizontalLists({
  items = ["Design", "Code", "Review"],
  emptyText = "Nothing here yet",
  label = "Categories",
}: HorizontalListsProps) {
  if (items.length === 0) return <p aria-label={label}>{emptyText}</p>;
  return (
    <ul aria-label={label} data-count={items.length} className="ds-flex ds-gap-2">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
