export interface GhostButtonsProps {
  label?: string;
  disabled?: boolean;
  onClick?: () => void;
}

/** GhostButtons: a low-emphasis action with no fill, for secondary choices (ADR-0014). */
export function GhostButtons({ label = "Cancel", disabled = false, onClick }: GhostButtonsProps) {
  return (
    <button
      type="button"
      className="ds-bg-transparent ds-underline"
      disabled={disabled}
      onClick={() => onClick?.()}
    >
      {label}
    </button>
  );
}
