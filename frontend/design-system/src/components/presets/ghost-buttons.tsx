/**
 * GhostButtons (research ghost-buttons.md): a low-emphasis action with no fill, for secondary
 * and follow-on choices. The label stays on one line (Material Design 3) and the target is at
 * least 44 CSS pixels high (WCAG 2.5.5). Colours come from the token classes. No runtime dependency.
 */
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "ghost-button";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-ghost-action] { padding-inline: 16px; }",
);

export interface GhostButtonsProps {
  label?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export function GhostButtons({ label = "Cancel", disabled = false, onClick }: GhostButtonsProps) {
  return (
    <div style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <button
        type="button"
        data-ghost-action
        className="ds-bg-transparent ds-underline"
        style={{ whiteSpace: "nowrap", minHeight: "44px" }}
        disabled={disabled}
        onClick={() => onClick?.()}
      >
        {label}
      </button>
    </div>
  );
}
