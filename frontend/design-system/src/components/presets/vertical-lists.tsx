import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "vlist";
const CONTAINER_CSS = [
  "[data-vlist-root] li { min-height: 44px; display: flex; align-items: center; }",
  containerRule(CONTAINER_NAME, "md", "[data-vlist-root] li { padding-inline: 16px; }"),
].join("\n");

export interface VerticalListsProps {
  items?: readonly string[];
  emptyText?: string;
  label?: string;
  loading?: boolean;
  error?: string;
}

/**
 * VerticalLists: items stacked in order, each row at least 44 CSS pixels tall (WCAG 2.5.5); the count is exposed.
 * An empty list says so, a loading list announces that it is loading, and an error is announced as an alert (ADR-0014).
 */
export function VerticalLists({
  items = ["Inbox", "Sent", "Drafts"],
  emptyText = "No items",
  label = "Folders",
  loading = false,
  error,
}: VerticalListsProps) {
  return (
    <div data-vlist-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      {error ? (
        <p role="alert">{error}</p>
      ) : loading ? (
        <p role="status" aria-live="polite">
          Loading items
        </p>
      ) : items.length === 0 ? (
        <p>{emptyText}</p>
      ) : (
        <ul aria-label={label} data-count={items.length}>
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
