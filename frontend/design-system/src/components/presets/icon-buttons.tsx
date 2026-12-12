import { IconButton } from "../kernels/controls";

/**
 * IconButtons (research icon-buttons.md): an icon-only action. The label is the accessible
 * name (WCAG 4.1.2) and also the tooltip shown on hover and focus. The tap target is at
 * least 48 by 48 CSS pixels (eBay playbook). The kernel control is reused; no runtime dependency.
 */
export interface IconButtonsProps {
  label?: string;
  icon?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export function IconButtons({
  label = "Close",
  icon = "×",
  disabled = false,
  onClick,
}: IconButtonsProps) {
  return (
    <span title={label} style={{ display: "inline-flex", minWidth: "48px", minHeight: "48px" }}>
      <IconButton label={label} icon={icon} disabled={disabled} onClick={onClick} />
    </span>
  );
}
