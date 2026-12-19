import { useState, type KeyboardEvent } from "react";

import { containerRule } from "../kernels/responsive";
import { nextRovingIndex } from "../kernels/roving";

const CONTAINER_NAME = "docked";
const CONTAINER_CSS = [
  "[data-dock-root] [role='toolbar'] { display: flex; gap: 4px; padding: 4px 8px; overflow-x: auto; background: var(--ds-surface); }",
  "[data-dock-root][data-edge='top'] [role='toolbar'] { border-bottom: 1px solid var(--ds-border); }",
  "[data-dock-root][data-edge='bottom'] [role='toolbar'] { border-top: 1px solid var(--ds-border); }",
  "[data-dock-root] button { min-height: 44px; min-width: 44px; flex: 0 0 auto; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-dock-root] [role='toolbar'] { gap: 8px; padding: 4px 16px; }",
  ),
].join("\n");

export interface DockedToolbarsProps {
  tools?: readonly string[];
  label?: string;
  onActivate?: (tool: string) => void;
  edge?: "top" | "bottom";
  disabled?: boolean;
}

/**
 * DockedToolbars: a row of tools fixed to the top or bottom edge. It never wraps: when the tools are wider than the
 * container the row scrolls sideways. One tab stop; Left and Right move focus and wrap (APG toolbar, ADR-0014).
 */
export function DockedToolbars({
  tools = ["Bold", "Italic", "Link"],
  label = "Formatting",
  onActivate,
  edge = "top",
  disabled = false,
}: DockedToolbarsProps) {
  const [focus, setFocus] = useState(0);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const next = nextRovingIndex(focus, tools.length, event.key, "horizontal");
    if (next < 0 || next === focus) return;
    event.preventDefault();
    setFocus(next);
    const siblings = event.currentTarget.parentElement?.children;
    (siblings?.item(next) as HTMLElement | null | undefined)?.focus();
  }

  return (
    <div
      data-dock-root
      data-edge={edge}
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      {tools.length === 0 ? (
        <p>No tools available.</p>
      ) : (
        <div role="toolbar" aria-label={label} aria-disabled={disabled || undefined}>
          {tools.map((tool, i) => (
            <button
              key={tool}
              type="button"
              tabIndex={i === focus ? 0 : -1}
              disabled={disabled}
              onKeyDown={onKeyDown}
              onFocus={() => setFocus(i)}
              onClick={() => onActivate?.(tool)}
            >
              {tool}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
