import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "alist";
const CONTAINER_CSS = [
  "[data-alist-root] button { min-height: 44px; min-width: 44px; }",
  containerRule(CONTAINER_NAME, "md", "[data-alist-root] button { padding-inline: 16px; }"),
].join("\n");

export interface ActionListsProps {
  actions?: ReadonlyArray<{ id: string; label: string; disabled?: boolean }>;
  onRun?: (id: string) => void;
  label?: string;
  loading?: boolean;
  error?: string;
}

/**
 * ActionLists: the things a reader can do to an item, one button per action. A disabled action is shown but cannot be
 * clicked or focused (native `disabled`, as in Primer's ActionList); no actions says so; errors and loading are announced (ADR-0014).
 */
export function ActionLists({
  actions = [
    { id: "rename", label: "Rename" },
    { id: "move", label: "Move", disabled: true },
  ],
  onRun,
  label = "Item actions",
  loading = false,
  error,
}: ActionListsProps) {
  return (
    <div data-alist-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      {error ? (
        <p role="alert">{error}</p>
      ) : loading ? (
        <p role="status" aria-live="polite">
          Loading actions
        </p>
      ) : actions.length === 0 ? (
        <p>No actions available.</p>
      ) : (
        <ul aria-label={label}>
          {actions.map((action) => (
            <li key={action.id}>
              <button type="button" disabled={action.disabled} onClick={() => onRun?.(action.id)}>
                {action.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
