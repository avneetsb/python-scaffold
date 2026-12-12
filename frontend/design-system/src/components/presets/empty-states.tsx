export interface EmptyStatesProps {
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/** EmptyStates: explains why a list has nothing in it and offers the next step; the action reports when chosen (ADR-0014). */
export function EmptyStates({
  title = "No projects yet",
  actionLabel = "Create a project",
  onAction,
}: EmptyStatesProps) {
  return (
    <section aria-label="Empty">
      <h3>{title}</h3>
      <button type="button" onClick={() => onAction?.()}>
        {actionLabel}
      </button>
    </section>
  );
}
