import { IconButton } from "../kernels/controls";

export interface IconButtonsProps {
  label?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
}

/** IconButtons: an icon-only action; the label is required so the control stays named for assistive technology (kernel control, ADR-0014). */
export function IconButtons({
  label = "Close",
  icon = "×",
  disabled = false,
  onClick,
}: IconButtonsProps) {
  return <IconButton label={label} icon={icon} disabled={disabled} onClick={onClick} />;
}
