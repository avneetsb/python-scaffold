import { DsSurface, type DsSurfaceProps } from "../surface";

export type ToastNotificationsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Toast notifications — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function ToastNotifications(props: ToastNotificationsProps) {
  return <DsSurface component="toast-notifications" label="Toast notifications" {...props} />;
}
