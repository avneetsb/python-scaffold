import { useState, type KeyboardEvent } from "react";

import { stepIndex } from "./horizontal-tabs";

export interface FloatingToolbarsProps {
  tools?: readonly string[];
  label?: string;
  onActivate?: (tool: string) => void;
}

/** FloatingToolbars: a small toolbar that floats over the content; arrow keys move focus along it and wrap (ADR-0014). */
export function FloatingToolbars({
  tools = ["Comment", "Highlight", "Share"],
  label = "Selection tools",
  onActivate,
}: FloatingToolbarsProps) {
  const [focus, setFocus] = useState(0);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      setFocus(stepIndex(focus, event.key === "ArrowRight" ? 1 : -1, tools.length));
    }
  }

  return (
    <div role="toolbar" aria-label={label} className="ds-fixed">
      {tools.map((tool, i) => (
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
      ))}
    </div>
  );
}
