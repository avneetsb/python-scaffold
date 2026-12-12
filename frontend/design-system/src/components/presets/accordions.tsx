import { useId, useState } from "react";

export interface AccordionsProps {
  items?: ReadonlyArray<{ id: string; title: string; content: string }>;
  allowMultiple?: boolean;
  defaultOpen?: readonly string[];
}

const DEFAULT_ITEMS = [
  { id: "shipping", title: "Shipping", content: "Orders leave the warehouse within two days." },
  { id: "returns", title: "Returns", content: "Returns are accepted for thirty days." },
];

/**
 * Accordions: each section expands and collapses; with allowMultiple off, opening one closes the others.
 * Each header button controls its panel and the panel is labelled by its header (WAI-ARIA accordion pattern).
 * With no sections it says so instead of rendering an empty container.
 */
export function Accordions({
  items = DEFAULT_ITEMS,
  allowMultiple = false,
  defaultOpen = [],
}: AccordionsProps) {
  const [open, setOpen] = useState<string[]>([...defaultOpen]);
  const uid = useId();

  function toggle(id: string) {
    setOpen((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      return allowMultiple ? [...prev, id] : [id];
    });
  }

  if (items.length === 0) return <p>No sections to show.</p>;

  return (
    <div className="ds-divide-y">
      {items.map((item) => {
        const expanded = open.includes(item.id);
        const headerId = `${uid}-header-${item.id}`;
        return (
          <div key={item.id}>
            <button
              id={headerId}
              type="button"
              aria-expanded={expanded}
              aria-controls={`${uid}-panel-${item.id}`}
              onClick={() => toggle(item.id)}
            >
              {item.title}
            </button>
            {expanded ? (
              <div id={`${uid}-panel-${item.id}`} role="region" aria-labelledby={headerId}>
                {item.content}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
