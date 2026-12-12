import { FloatingActionButton } from "../kernels/controls";

export interface FloatingActionButtonsProps {
  label?: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  onClick?: () => void;
}

/** FloatingActionButtons: the one primary action of a screen, kept above the content (kernel control, ADR-0014). */
export function FloatingActionButtons({
  label = "Create",
  icon = "+",
  disabled = false,
  onClick,
}: FloatingActionButtonsProps) {
  return <FloatingActionButton label={label} icon={icon} disabled={disabled} onClick={onClick} />;
}
