export interface ActionListsProps {
  actions?: ReadonlyArray<{ id: string; label: string; disabled?: boolean }>;
  onRun?: (id: string) => void;
  label?: string;
}

/** ActionLists: a list of things the reader can do to an item; a disabled action is shown but cannot run; no actions says so (ADR-0014). */
export function ActionLists({
  actions = [
    { id: "rename", label: "Rename" },
    { id: "move", label: "Move", disabled: true },
  ],
  onRun,
  label = "Item actions",
}: ActionListsProps) {
  if (actions.length === 0) return <p aria-label={label}>No actions available.</p>;
  return (
    <ul aria-label={label}>
      {actions.map((a) => (
        <li key={a.id}>
          <button type="button" disabled={a.disabled} onClick={() => onRun?.(a.id)}>
            {a.label}
          </button>
        </li>
      ))}
    </ul>
  );
}
