import { useId } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "empty";
const CONTAINER_CSS = [
  "[data-empty-root] [data-empty] { display: flex; flex-direction: column; align-items: flex-start; gap: var(--ds-space-3); padding: var(--ds-space-5) var(--ds-space-4); background: var(--ds-surface-muted); color: var(--ds-text); border: 1px dashed var(--ds-border-strong); border-radius: var(--ds-radius-md); }",
  "[data-empty-root] [data-empty] p { margin: 0; color: var(--ds-text-muted); }",
  "[data-empty-root] button { min-height: 44px; min-width: 44px; padding-inline: var(--ds-space-4); }",
  containerRule(
    "empty",
    "md",
    "[data-empty-root] [data-empty] { align-items: center; text-align: center; padding: var(--ds-space-7) var(--ds-space-5); }",
  ),
].join("\n");

export interface EmptyStatesProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** EmptyStates: says why a list has nothing in it and offers the next step; the section is named by its heading, and the action reports when chosen. An empty action label offers no button (ADR-0014). */
export function EmptyStates({
  title = "No projects yet",
  description = "Projects you create appear here.",
  actionLabel = "Create a project",
  onAction,
}: EmptyStatesProps) {
  const titleId = useId();
  return (
    <div data-empty-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <section data-empty aria-labelledby={titleId}>
        <h3 id={titleId}>{title}</h3>
        <p>{description}</p>
        {actionLabel === "" ? null : (
          <button type="button" onClick={() => onAction?.()}>
            {actionLabel}
          </button>
        )}
      </section>
    </div>
  );
}
