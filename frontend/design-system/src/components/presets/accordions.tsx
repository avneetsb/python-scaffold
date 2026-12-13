import { useId, useState } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "accordions";
const CONTAINER_CSS = [
  "[data-accordions-root] button { min-height: 44px; min-width: 44px; width: 100%; text-align: left; }",
  "[data-accordions-root] button { padding: var(--ds-space-3); }",
  '[data-accordions-root] [role="region"] { padding: var(--ds-space-3); }',
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-accordions-root] button { padding-inline: var(--ds-space-4); }",
  ),
].join("\n");

export interface AccordionsProps {
  items?: ReadonlyArray<{ id: string; title: string; content: string; disabled?: boolean }>;
  allowMultiple?: boolean;
  defaultOpen?: readonly string[];
  loading?: boolean;
  error?: string;
}

const DEFAULT_ITEMS = [
  { id: "shipping", title: "Shipping", content: "Orders leave the warehouse within two days." },
  { id: "returns", title: "Returns", content: "Returns are accepted for thirty days." },
];

/**
 * Accordions: each section expands and collapses; with allowMultiple off, opening one closes the others.
 * Each header is a button inside a heading and controls its panel; the panel is labelled by its header (WAI-ARIA
 * accordion pattern). A disabled section cannot be opened. With no sections, or while loading or failing, the
 * component says so instead of rendering an empty container.
 */
export function Accordions({
  items = DEFAULT_ITEMS,
  allowMultiple = false,
  defaultOpen = [],
  loading = false,
  error,
}: AccordionsProps) {
  const [open, setOpen] = useState<string[]>([...defaultOpen]);
  const uid = useId();

  function toggle(id: string) {
    setOpen((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      return allowMultiple ? [...prev, id] : [id];
    });
  }

  if (error) return <p role="alert">{error}</p>;
  if (loading)
    return (
      <p role="status" aria-live="polite">
        Loading sections
      </p>
    );
  if (items.length === 0) return <p>No sections to show.</p>;

  return (
    <div
      data-accordions-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <div className="ds-divide-y">
        {items.map((item) => {
          const expanded = open.includes(item.id);
          const headerId = `${uid}-header-${item.id}`;
          return (
            <div key={item.id}>
              <h3>
                <button
                  id={headerId}
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`${uid}-panel-${item.id}`}
                  disabled={item.disabled}
                  onClick={() => toggle(item.id)}
                >
                  <span>{item.title}</span>
                  <span aria-hidden="true">{expanded ? "−" : "+"}</span>
                </button>
              </h3>
              {expanded ? (
                <div id={`${uid}-panel-${item.id}`} role="region" aria-labelledby={headerId}>
                  {item.content}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
