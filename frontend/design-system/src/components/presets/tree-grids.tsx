import { useState } from "react";

export interface TreeNode {
  id: string;
  label: string;
  children?: readonly TreeNode[];
}

/** Ids of the nodes whose children are shown: toggling one adds or removes it, and the rest are unchanged. */
export function toggleExpanded(expanded: readonly string[], id: string): string[] {
  return expanded.includes(id) ? expanded.filter((x) => x !== id) : [...expanded, id];
}

export interface TreeGridsProps {
  nodes?: readonly TreeNode[];
  label?: string;
}

const DEFAULT_NODES: TreeNode[] = [
  { id: "docs", label: "Docs", children: [{ id: "guide", label: "Guide" }] },
  { id: "src", label: "Source" },
];

/** TreeGrids: a hierarchy whose branches expand and collapse; only the branches the reader opened are shown (ADR-0014). */
export function TreeGrids({ nodes = DEFAULT_NODES, label = "Files" }: TreeGridsProps) {
  const [expanded, setExpanded] = useState<string[]>([]);

  function renderNodes(list: readonly TreeNode[], depth: number): React.ReactNode {
    return list.map((node) => {
      const hasChildren = (node.children?.length ?? 0) > 0;
      const open = expanded.includes(node.id);
      return (
        <li
          key={node.id}
          role="treeitem"
          aria-level={depth + 1}
          aria-expanded={hasChildren ? open : undefined}
          style={{ paddingLeft: depth * 12 }}
        >
          {hasChildren ? (
            <button type="button" onClick={() => setExpanded((e) => toggleExpanded(e, node.id))}>
              {node.label}
            </button>
          ) : (
            <span>{node.label}</span>
          )}
          {hasChildren && open ? (
            <ul role="group">{renderNodes(node.children ?? [], depth + 1)}</ul>
          ) : null}
        </li>
      );
    });
  }

  if (nodes.length === 0) return <p aria-label={label}>No files to show.</p>;
  return (
    <ul role="tree" aria-label={label}>
      {renderNodes(nodes, 0)}
    </ul>
  );
}
