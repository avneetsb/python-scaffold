import { DsSurface, type DsSurfaceProps } from "../surface";

export type FloatingActionButtonsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Floating Action Buttons (FAB) — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function FloatingActionButtons(props: FloatingActionButtonsProps) {
  return (
    <DsSurface
      component="floating-action-buttons"
      label="Floating Action Buttons (FAB)"
      {...props}
    />
  );
}
