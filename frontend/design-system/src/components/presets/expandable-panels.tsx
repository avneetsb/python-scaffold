import { useId, useState, type ReactNode } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "expandable";
const CONTAINER_CSS = [
  "[data-expandable-root] button { min-height: 44px; min-width: 44px; width: 100%; text-align: left; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-expandable-root] button { padding-inline: var(--ds-space-4); }",
  ),
].join("\n");

export interface ExpandablePanelsProps {
  title?: string;
  children?: ReactNode;
  defaultOpen?: boolean;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
  onToggle?: (open: boolean) => void;
}

/**
 * ExpandablePanels: a titled, bordered panel whose body opens and closes; the state is reported (ADR-0014).
 * The title is a disclosure button that controls the body (WAI-ARIA disclosure pattern). When open, the body shows
 * the error or loading message in place of the content, or says so when there is no content.
 */
export function ExpandablePanels({
  title = "Advanced options",
  children = "Panel body",
  defaultOpen = false,
  disabled = false,
  loading = false,
  error,
  onToggle,
}: ExpandablePanelsProps) {
  const [open, setOpen] = useState(defaultOpen);
  const uid = useId();
  const titleId = `${uid}-title`;
  const bodyId = `${uid}-body`;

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
    <section
      data-expandable-root
      className="ds-card"
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <button
        id={titleId}
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        disabled={disabled}
        onClick={() => {
          const next = !open;
          setOpen(next);
          onToggle?.(next);
        }}
      >
        {title}
      </button>
      {open ? (
        <div id={bodyId} role="region" aria-labelledby={titleId}>
          {body}
        </div>
      ) : null}
    </section>
  );
}
