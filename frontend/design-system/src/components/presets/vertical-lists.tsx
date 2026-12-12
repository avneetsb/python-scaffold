export interface VerticalListsProps {
  items?: readonly string[];
  emptyText?: string;
  label?: string;
}

/** VerticalLists: items stacked in order with their count; an empty list says so instead of showing nothing (ADR-0014). */
export function VerticalLists({
  items = ["Inbox", "Sent", "Drafts"],
  emptyText = "No items",
  label = "Folders",
}: VerticalListsProps) {
  if (items.length === 0) return <p aria-label={label}>{emptyText}</p>;
  return (
    <ul aria-label={label} data-count={items.length}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
