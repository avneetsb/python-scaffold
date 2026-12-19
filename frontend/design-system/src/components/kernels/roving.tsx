import { useState, type KeyboardEvent, type ReactNode } from "react";

/**
 * Roving-focus kernel for menus, tabs, radio groups and toolbars (APG).
 * Exactly one item in the group is in the tab order (`tabIndex=0`); the rest
 * are `-1`. Arrow keys move the roving index, with wrap-around, and Home/End
 * jump to the ends. Pure key handling is in `nextRovingIndex` so it is tested
 * without a browser. No runtime dependency.
 */

export type RovingOrientation = "horizontal" | "vertical" | "both";

/**
 * Next roving index for a key. Wraps at both ends, as APG menus and tabs do.
 * Returns `current` for keys outside the group's orientation. Pure.
 */
export function nextRovingIndex(
  current: number,
  count: number,
  key: string,
  orientation: RovingOrientation = "both",
): number {
  if (count <= 0) return -1;
  const at = current >= 0 && current < count ? current : 0;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  const forward =
    (orientation !== "vertical" && key === "ArrowRight") ||
    (orientation !== "horizontal" && key === "ArrowDown");
  const backward =
    (orientation !== "vertical" && key === "ArrowLeft") ||
    (orientation !== "horizontal" && key === "ArrowUp");
  if (forward) return (at + 1) % count;
  if (backward) return (at - 1 + count) % count;
  return at;
}

export interface RovingGroupProps {
  label: string;
  orientation?: RovingOrientation;
  children: ReactNode[];
  role?: "toolbar" | "tablist" | "menu" | "radiogroup";
}

/** Group that keeps one item in the tab order and moves it with the arrow keys. */
export function RovingGroup({
  label,
  orientation = "both",
  children,
  role = "toolbar",
}: RovingGroupProps) {
  const [active, setActive] = useState(0);

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const next = nextRovingIndex(active, children.length, e.key, orientation);
    if (next !== active && next >= 0) {
      e.preventDefault();
      setActive(next);
      const el = e.currentTarget.children.item(next) as HTMLElement | null;
      el?.focus();
    }
  }

  return (
    <div role={role} aria-label={label} onKeyDown={onKeyDown}>
      {children.map((child, i) => (
        <div
          key={i}
          tabIndex={i === active ? 0 : -1}
          data-roving-active={i === active ? "true" : undefined}
        >
          {child}
        </div>
      ))}
    </div>
  );
}
