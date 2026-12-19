import { useState } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "sortable";
const CONTAINER_CSS = [
  "[data-sortable-root] button { min-height: 44px; min-width: 44px; }",
  containerRule(CONTAINER_NAME, "md", "[data-sortable-root] li { padding-inline: 16px; }"),
].join("\n");

/** Moves the item at `from` by one place in the direction given, returning a new list; the ends do not move. */
export function moveItem(items: readonly string[], from: number, delta: -1 | 1): string[] {
  const to = from + delta;
  if (from < 0 || from >= items.length || to < 0 || to >= items.length) return [...items];
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved !== undefined) next.splice(to, 0, moved);
  return next;
}

export interface DraggableSortableListsProps {
  items?: readonly string[];
  label?: string;
  onChange?: (items: string[]) => void;
  loading?: boolean;
  error?: string;
  emptyText?: string;
}

/**
 * DraggableSortableLists: an ordered list the reader reorders with Move up and Move down buttons. Each button is a
 * single-pointer alternative to dragging (WCAG 2.5.7), works from the keyboard, and the new position is announced.
 * The buttons at the ends are disabled, so a list cannot be moved past its first or last item (ADR-0014).
 */
export function DraggableSortableLists({
  items = ["First", "Second", "Third"],
  label = "Ranking",
  onChange,
  loading = false,
  error,
  emptyText = "Nothing to order",
}: DraggableSortableListsProps) {
  const [order, setOrder] = useState<string[]>([...items]);
  const [announcement, setAnnouncement] = useState("");

  function move(index: number, delta: -1 | 1) {
    const next = moveItem(order, index, delta);
    const moved = order[index];
    setOrder(next);
    onChange?.(next);
    if (moved !== undefined) {
      setAnnouncement(`${moved} is now at position ${index + delta + 1} of ${next.length}`);
    }
  }

  return (
    <div data-sortable-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      {error ? (
        <p role="alert">{error}</p>
      ) : loading ? (
        <p role="status" aria-live="polite">
          Loading order
        </p>
      ) : order.length === 0 ? (
        <p>{emptyText}</p>
      ) : (
        <ol aria-label={label}>
          {order.map((item, index) => (
            <li key={item} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ flex: 1 }}>{item}</span>
              <button
                type="button"
                aria-label={`Move ${item} up`}
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                Up
              </button>
              <button
                type="button"
                aria-label={`Move ${item} down`}
                disabled={index === order.length - 1}
                onClick={() => move(index, 1)}
              >
                Down
              </button>
            </li>
          ))}
        </ol>
      )}
      <p aria-live="polite" data-announcement>
        {announcement}
      </p>
    </div>
  );
}
