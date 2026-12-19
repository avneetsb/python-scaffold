import { ButtonGroup } from "../kernels/controls";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "button-group";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-group-root] button { padding-inline: 16px; }",
);

/**
 * ButtonGroups (research button-groups.md): related actions side by side, reached with one tab
 * stop and arrow keys (APG toolbar). Each button is at least 44 CSS pixels high (WCAG 2.5.5).
 * More than five items is outside the segmented-button range; the note suggests chips (Android).
 */
export interface ButtonGroupsProps {
  items?: ReadonlyArray<{ label: string; onClick?: () => void }>;
  label?: string;
  onSelect?: (index: number) => void;
}

const DEFAULT_ITEMS = [{ label: "Left" }, { label: "Middle" }, { label: "Right" }];
const BUTTON_GROUP_RECOMMENDED_MAX = 5;

/** ButtonGroups: related actions side by side; each press reports the index of the button that was used; no actions says so (kernel group, ADR-0014). */
export function ButtonGroups({
  items = DEFAULT_ITEMS,
  label = "Alignment",
  onSelect,
}: ButtonGroupsProps) {
  if (items.length === 0) return <p aria-label={label}>No actions available.</p>;
  return (
    <div data-group-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <ButtonGroup label={label}>
        {items.map((item, index) => (
          <button
            key={`${index}-${item.label}`}
            type="button"
            style={{ minHeight: "44px", minWidth: "44px" }}
            onClick={() => {
              item.onClick?.();
              onSelect?.(index);
            }}
          >
            {item.label}
          </button>
        ))}
      </ButtonGroup>
      {items.length > BUTTON_GROUP_RECOMMENDED_MAX ? (
        <p role="note">More than {BUTTON_GROUP_RECOMMENDED_MAX} actions: consider chips.</p>
      ) : null}
    </div>
  );
}
