import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "treegrids";
const CONTAINER_CSS = [
  "[data-tree-grids-root] button { min-height: 44px; min-width: 44px; text-align: start; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-tree-grids-root] li { padding-block: 4px; } [data-tree-grids-root] button { padding-inline: 12px; }",
  ),
].join("\n");

export interface TreeNode {
  id: string;
  label: string;
  children?: readonly TreeNode[];
}

/** Ids of the nodes whose children are shown: toggling one adds or removes it, and the rest are unchanged. */
export function toggleExpanded(expanded: readonly string[], id: string): string[] {
  return expanded.includes(id) ? expanded.filter((x) => x !== id) : [...expanded, id];
}

/** A node that is on screen: its depth, its parent's id and whether it has children. */
export interface VisibleTreeItem {
  id: string;
  label: string;
  depth: number;
  parentId: string | null;
  hasChildren: boolean;
}

/** The nodes on screen in reading order: a branch's children appear only when the branch is expanded. Pure. */
export function visibleTreeItems(
  nodes: readonly TreeNode[],
  expanded: readonly string[],
  depth = 0,
  parentId: string | null = null,
): VisibleTreeItem[] {
  return nodes.flatMap((node) => {
    const hasChildren = (node.children?.length ?? 0) > 0;
    const item: VisibleTreeItem = { id: node.id, label: node.label, depth, parentId, hasChildren };
    const below =
      hasChildren && expanded.includes(node.id)
        ? visibleTreeItems(node.children ?? [], expanded, depth + 1, node.id)
        : [];
    return [item, ...below];
  });
}

/**
 * The next focused item and expanded set for a key, following the APG treeview keys:
 * Down and Up move one visible item (no wrap), Home and End go to the ends, Right expands a
 * collapsed branch or moves to its first child, Left collapses an open branch or moves to the parent.
 * Pure.
 */
export function treeMove(
  items: readonly VisibleTreeItem[],
  index: number,
  key: string,
  expanded: readonly string[],
): { index: number; expanded: string[] } {
  const current = items[index];
  const last = items.length - 1;
  const stay = { index, expanded: [...expanded] };
  if (!current || last < 0) return stay;
  switch (key) {
    case "ArrowDown":
      return { index: Math.min(last, index + 1), expanded: [...expanded] };
    case "ArrowUp":
      return { index: Math.max(0, index - 1), expanded: [...expanded] };
    case "Home":
      return { index: 0, expanded: [...expanded] };
    case "End":
      return { index: last, expanded: [...expanded] };
    case "ArrowRight":
      if (!current.hasChildren) return stay;
      if (!expanded.includes(current.id)) return { index, expanded: [...expanded, current.id] };
      return { index: Math.min(last, index + 1), expanded: [...expanded] };
    case "ArrowLeft": {
      if (current.hasChildren && expanded.includes(current.id))
        return { index, expanded: expanded.filter((x) => x !== current.id) };
      const parent = items.findIndex((item) => item.id === current.parentId);
      return parent >= 0 ? { index: parent, expanded: [...expanded] } : stay;
    }
    default:
      return stay;
  }
}

export interface TreeGridsProps {
  nodes?: readonly TreeNode[];
  label?: string;
  loading?: boolean;
  error?: string;
}

const DEFAULT_NODES: TreeNode[] = [
  { id: "docs", label: "Docs", children: [{ id: "guide", label: "Guide" }] },
  { id: "src", label: "Source" },
];

/** TreeGrids: a hierarchy whose branches expand and collapse with the APG treeview keys; only the branches the reader opened are shown (ADR-0014). */
export function TreeGrids({
  nodes = DEFAULT_NODES,
  label = "Files",
  loading = false,
  error,
}: TreeGridsProps) {
  const [expanded, setExpanded] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const treeRef = useRef<HTMLUListElement>(null);
  const items = visibleTreeItems(nodes, expanded);
  const indexOf = new Map(items.map((item, i) => [item.id, i]));

  function focusItem(index: number) {
    treeRef.current?.querySelector<HTMLElement>(`[data-tree-index="${index}"]`)?.focus();
  }

  function onKeyDown(e: KeyboardEvent<HTMLUListElement>) {
    const next = treeMove(items, active, e.key, expanded);
    if (next.index === active && next.expanded.length === expanded.length) return;
    e.preventDefault();
    setExpanded(next.expanded);
    setActive(next.index);
    focusItem(next.index);
  }

  function renderNodes(list: readonly TreeNode[], depth: number): ReactNode {
    return list.map((node) => {
      const hasChildren = (node.children?.length ?? 0) > 0;
      const open = expanded.includes(node.id);
      const index = indexOf.get(node.id) ?? 0;
      return (
        <li
          key={node.id}
          role="treeitem"
          aria-level={depth + 1}
          aria-expanded={hasChildren ? open : undefined}
          style={{ paddingLeft: depth * 12 }}
        >
          <button
            type="button"
            data-tree-index={index}
            tabIndex={index === active ? 0 : -1}
            onFocus={() => setActive(index)}
            onClick={() => {
              setActive(index);
              if (hasChildren) setExpanded((e) => toggleExpanded(e, node.id));
            }}
          >
            {node.label}
          </button>
          {hasChildren && open ? (
            <ul role="group">{renderNodes(node.children ?? [], depth + 1)}</ul>
          ) : null}
        </li>
      );
    });
  }

  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading files…</p>;
  else if (nodes.length === 0) content = <p aria-label={label}>No files to show.</p>;
  else
    content = (
      <ul ref={treeRef} role="tree" aria-label={label} onKeyDown={onKeyDown}>
        {renderNodes(nodes, 0)}
      </ul>
    );

  return (
    <div
      data-tree-grids-root
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        color: "var(--ds-text)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      {content}
    </div>
  );
}
