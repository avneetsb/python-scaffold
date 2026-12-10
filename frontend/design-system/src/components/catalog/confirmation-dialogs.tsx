import { DsSurface, type DsSurfaceProps } from "../surface";

export type ConfirmationDialogsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Confirmation dialogs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ConfirmationDialogs(props: ConfirmationDialogsProps) {
  return <DsSurface component="confirmation-dialogs" label="Confirmation dialogs" {...props} />;
}
