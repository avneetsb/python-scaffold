import { useState, type KeyboardEvent } from "react";

import { stepIndex } from "./horizontal-tabs";

export interface RibbonToolbarsProps {
  groups?: ReadonlyArray<{ name: string; tools: readonly string[] }>;
  onActivate?: (tool: string) => void;
}

/** RibbonToolbars: tools grouped under tabs of related work; arrow keys move focus through every tool in order and wrap; with no tools it says so (ADR-0014). */
export function RibbonToolbars({
  groups = [
    { name: "Home", tools: ["Paste", "Copy"] },
    { name: "Insert", tools: ["Table", "Image"] },
  ],
  onActivate,
}: RibbonToolbarsProps) {
  const flat = groups.flatMap((g) => g.tools);
  const [focus, setFocus] = useState(0);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      setFocus(stepIndex(focus, event.key === "ArrowRight" ? 1 : -1, flat.length));
    }
  }

  if (flat.length === 0) return <p aria-label="Ribbon">No tools available.</p>;

  let index = 0;
  return (
    <div role="toolbar" aria-label="Ribbon">
      {groups.map((g) => (
        <div key={g.name} role="group" aria-label={g.name}>
          {g.tools.map((tool) => {
            const i = index;
            index += 1;
            return (
              <button
                key={tool}
                type="button"
                tabIndex={i === focus ? 0 : -1}
                onKeyDown={onKeyDown}
                onFocus={() => setFocus(i)}
                onClick={() => onActivate?.(tool)}
              >
                {tool}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
