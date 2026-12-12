import { useState, type KeyboardEvent } from "react";

import { containerRule } from "../kernels/responsive";
import { nextRovingIndex } from "../kernels/roving";

const CONTAINER_NAME = "floating";
const CONTAINER_CSS = [
  "[data-float-root] [role='toolbar'] { display: flex; flex-wrap: wrap; gap: 4px; padding: 4px; border-radius: var(--ds-radius-lg); background: var(--ds-surface); box-shadow: var(--ds-shadow-md); }",
  "[data-float-root] button { min-height: 44px; min-width: 44px; }",
  containerRule(CONTAINER_NAME, "md", "[data-float-root] [role='toolbar'] { flex-wrap: nowrap; }"),
].join("\n");

export interface FloatingToolbarsProps {
  tools?: readonly string[];
  label?: string;
  onActivate?: (tool: string) => void;
  disabled?: boolean;
}

/**
 * FloatingToolbars: a small toolbar that floats over the content. It is one tab stop (APG toolbar, roving tabindex);
 * Left and Right move focus along it and wrap, Home and End jump to the ends. With no tools it says so (ADR-0014).
 */
export function FloatingToolbars({
  tools = ["Comment", "Highlight", "Share"],
  label = "Selection tools",
  onActivate,
  disabled = false,
}: FloatingToolbarsProps) {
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
    <div data-float-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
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
