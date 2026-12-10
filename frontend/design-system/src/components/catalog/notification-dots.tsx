import { DsSurface, type DsSurfaceProps } from "../surface";

export type NotificationDotsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Notification dots — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function NotificationDots(props: NotificationDotsProps) {
  return <DsSurface component="notification-dots" label="Notification dots" {...props} />;
}
