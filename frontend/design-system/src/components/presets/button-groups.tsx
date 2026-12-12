import { ButtonGroup } from "../kernels/controls";

export interface ButtonGroupsProps {
  items?: ReadonlyArray<{ label: string; onClick?: () => void }>;
  label?: string;
  onSelect?: (index: number) => void;
}

const DEFAULT_ITEMS = [{ label: "Left" }, { label: "Middle" }, { label: "Right" }];

/** ButtonGroups: related actions side by side; each press reports the index of the button that was used; no actions says so (kernel group, ADR-0014). */
export function ButtonGroups({
  items = DEFAULT_ITEMS,
  label = "Alignment",
  onSelect,
}: ButtonGroupsProps) {
  if (items.length === 0) return <p aria-label={label}>No actions available.</p>;
  return (
    <ButtonGroup label={label}>
      {items.map((item, index) => (
        <button
          key={`${index}-${item.label}`}
          type="button"
          onClick={() => {
            item.onClick?.();
            onSelect?.(index);
          }}
        >
          {item.label}
        </button>
      ))}
    </ButtonGroup>
  );
}
