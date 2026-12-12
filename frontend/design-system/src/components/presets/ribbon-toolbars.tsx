import { useState, type KeyboardEvent } from "react";

import { containerRule } from "../kernels/responsive";
import { nextRovingIndex } from "../kernels/roving";

const CONTAINER_NAME = "ribbon";
const CONTAINER_CSS = [
  "[data-ribbon-root] [role='toolbar'] { display: flex; flex-wrap: wrap; gap: 12px; padding: 8px; background: var(--ds-surface); border-bottom: 1px solid var(--ds-border); }",
  "[data-ribbon-root] [role='group'] { display: flex; flex-direction: column; gap: 4px; }",
  "[data-ribbon-root] button { min-height: 44px; min-width: 44px; }",
  containerRule(CONTAINER_NAME, "md", "[data-ribbon-root] [role='toolbar'] { flex-wrap: nowrap; }"),
].join("\n");

export interface RibbonToolbarsProps {
  groups?: ReadonlyArray<{ name: string; tools: readonly string[] }>;
  onActivate?: (tool: string) => void;
  disabled?: boolean;
}

/**
 * RibbonToolbars: tools grouped under their section names. The whole ribbon is one toolbar with one tab stop; Left and
 * Right move focus through every tool in order and wrap, across group boundaries. With no tools it says so (ADR-0014).
 */
export function RibbonToolbars({
  groups = [
    { name: "Clipboard", tools: ["Paste", "Copy"] },
    { name: "Insert", tools: ["Table", "Image"] },
  ],
  onActivate,
  disabled = false,
}: RibbonToolbarsProps) {
  const [focus, setFocus] = useState(0);
  const total = groups.reduce((count, group) => count + group.tools.length, 0);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    const at = buttons.indexOf(event.target as HTMLButtonElement);
    if (at < 0) return;
    const next = nextRovingIndex(at, buttons.length, event.key, "horizontal");
    if (next < 0 || next === at) return;
    event.preventDefault();
    setFocus(next);
    buttons[next]?.focus();
  }

  return (
    <div data-ribbon-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      {total === 0 ? (
        <p>No tools available.</p>
      ) : (
        <div
          role="toolbar"
          aria-label="Ribbon"
          aria-disabled={disabled || undefined}
          onKeyDown={onKeyDown}
        >
          {groups.map((group, g) => {
            const start = groups
              .slice(0, g)
              .reduce((count, earlier) => count + earlier.tools.length, 0);
            return (
              <div key={group.name} role="group" aria-label={group.name}>
                {group.tools.map((tool, t) => {
                  const index = start + t;
                  return (
                    <button
                      key={tool}
                      type="button"
                      tabIndex={index === focus ? 0 : -1}
                      disabled={disabled}
                      onFocus={() => setFocus(index)}
                      onClick={() => onActivate?.(tool)}
                    >
                      {tool}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
