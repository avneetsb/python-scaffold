import type { ReactNode } from "react";
import { FloatingActionButton } from "../kernels/controls";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "fab";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-fab-wrap] > button { margin-inline-start: auto; }",
);

/**
 * FloatingActionButtons (research floating-action-buttons.md): the one primary action
 * of a screen. A FAB is never rendered disabled: when its action is unavailable the FAB
 * is not shown at all (Material Design 3). The label is the accessible name, so an
 * icon-only FAB still announces its action (APG names; Material Web).
 */
export interface FloatingActionButtonsProps {
  label?: string;
  icon?: ReactNode;
  /** When true, the action is unavailable and the FAB is not rendered. */
  unavailable?: boolean;
  onClick?: () => void;
}

export function FloatingActionButtons({
  label = "Create",
  icon = "+",
  unavailable = false,
  onClick,
}: FloatingActionButtonsProps) {
  if (unavailable) return null;
  return (
    <div data-fab-wrap style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <FloatingActionButton label={label} icon={icon} onClick={onClick} />
    </div>
  );
}
