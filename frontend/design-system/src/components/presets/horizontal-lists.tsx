import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "hlist";
const CONTAINER_CSS = [
  "[data-hlist-root] li { flex: 0 0 auto; min-height: 44px; display: flex; align-items: center; scroll-snap-align: start; }",
  containerRule(CONTAINER_NAME, "md", "[data-hlist-root] li { min-width: 160px; }"),
].join("\n");

export interface HorizontalListsProps {
  items?: readonly string[];
  emptyText?: string;
  label?: string;
  loading?: boolean;
  error?: string;
}

/**
 * HorizontalLists: items in one row that scrolls sideways; the row is a focusable scroll region so arrow keys reach
 * items that are off screen, and items snap to the start edge. An empty row says so (ADR-0014).
 */
export function HorizontalLists({
  items = ["Inbox", "Sent", "Drafts", "Archive", "Trash"],
  emptyText = "No items",
  label = "Shortcuts",
  loading = false,
  error,
}: HorizontalListsProps) {
  return (
    <div data-hlist-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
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
        <ul
          aria-label={label}
          data-count={items.length}
          tabIndex={0}
          style={{
            display: "flex",
            gap: "8px",
            listStyle: "none",
            margin: 0,
            padding: "4px",
            overflowX: "auto",
            scrollSnapType: "x mandatory",
          }}
        >
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
