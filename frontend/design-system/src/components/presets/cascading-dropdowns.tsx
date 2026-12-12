import { useState } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "cascade";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-cascade-root] select { min-height: 44px; }",
);

export type CascadeOptions = Record<string, readonly string[]>;

/** Options for a parent choice; an unknown or empty parent yields no options, so nothing stale is offered. */
export function childOptions(tree: CascadeOptions, parent: string): string[] {
  return parent in tree ? [...(tree[parent] ?? [])] : [];
}

export interface CascadingDropdownsProps {
  tree?: CascadeOptions;
  onChange?: (parent: string, child: string | null) => void;
}

/** CascadingDropdowns: the second choice depends on the first; changing the first clears the second (ADR-0014). */
export function CascadingDropdowns({
  tree = { Europe: ["Berlin", "Paris"], Asia: ["Tokyo", "Seoul"] },
  onChange,
}: CascadingDropdownsProps) {
  const [parent, setParent] = useState("");
  const [child, setChild] = useState<string | null>(null);
  const children = childOptions(tree, parent);

  return (
    <div data-cascade-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <select
        aria-label="Region"
        value={parent}
        onChange={(e) => {
          setParent(e.target.value);
          setChild(null);
          onChange?.(e.target.value, null);
        }}
      >
        <option value="">Choose a region</option>
        {Object.keys(tree).map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <select
        aria-label="City"
        value={child ?? ""}
        disabled={children.length === 0}
        onChange={(e) => {
          setChild(e.target.value);
          onChange?.(parent, e.target.value);
        }}
      >
        <option value="">Choose a city</option>
        {children.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
    </div>
  );
}
