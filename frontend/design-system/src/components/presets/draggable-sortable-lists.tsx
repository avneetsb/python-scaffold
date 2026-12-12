import { useState } from "react";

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
  initial?: readonly string[];
  onChange?: (items: string[]) => void;
  label?: string;
}

/** DraggableSortableLists: items reordered with the keyboard-accessible move controls; each order change is reported (ADR-0014). */
export function DraggableSortableLists({
  initial = ["First", "Second", "Third"],
  onChange,
  label = "Priorities",
}: DraggableSortableListsProps) {
  const [items, setItems] = useState<string[]>([...initial]);

  function move(index: number, delta: -1 | 1) {
    const next = moveItem(items, index, delta);
    setItems(next);
    onChange?.(next);
  }

  return (
    <ol aria-label={label}>
      {items.map((item, i) => (
        <li key={item}>
          <span>{item}</span>
          <button
            type="button"
            aria-label={`Move ${item} up`}
            disabled={i === 0}
            onClick={() => move(i, -1)}
          >
            ↑
          </button>
          <button
            type="button"
            aria-label={`Move ${item} down`}
            disabled={i === items.length - 1}
            onClick={() => move(i, 1)}
          >
            ↓
          </button>
        </li>
      ))}
    </ol>
  );
}
