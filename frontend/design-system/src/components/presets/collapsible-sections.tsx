import { useId, useState, type ReactNode } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "collapsible";
const CONTAINER_CSS = [
  "[data-collapsible-root] button { min-height: 44px; min-width: 44px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-collapsible-root] button { padding-inline: var(--ds-space-4); }",
  ),
].join("\n");

export interface CollapsibleSectionsProps {
  title?: string;
  children?: ReactNode;
  defaultOpen?: boolean;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
  onToggle?: (open: boolean) => void;
}

/**
 * CollapsibleSections: a titled block that hides its content; the open state is reported (ADR-0014).
 * The title is a disclosure button that controls the region (WAI-ARIA disclosure pattern). When open, the region
 * shows the error or loading message in place of the content, or says so when there is no content.
 */
export function CollapsibleSections({
  title = "Section",
  children = "Section content",
  defaultOpen = false,
  disabled = false,
  loading = false,
  error,
  onToggle,
}: CollapsibleSectionsProps) {
  const [open, setOpen] = useState(defaultOpen);
  const uid = useId();
  const titleId = `${uid}-title`;
  const regionId = `${uid}-region`;

  function toggle() {
    const next = !open;
    setOpen(next);
    onToggle?.(next);
  }

  let body: ReactNode = children;
  if (error) body = <p role="alert">{error}</p>;
  else if (loading)
    body = (
      <p role="status" aria-live="polite">
        Loading content
      </p>
    );
  else if (children === null || children === false || children === "")
    body = <p>No content to show.</p>;

  return (
    <div
      data-collapsible-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <button
        id={titleId}
        type="button"
        aria-expanded={open}
        aria-controls={regionId}
        disabled={disabled}
        onClick={toggle}
      >
        {title}
      </button>
      {open ? (
        <div id={regionId} role="region" aria-labelledby={titleId}>
          {body}
        </div>
      ) : null}
    </div>
  );
}
