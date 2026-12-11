import { DsSurface, type DsSurfaceProps } from "../surface";

export type GlobalAnnouncementBarsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Global announcement bars — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function GlobalAnnouncementBars(props: GlobalAnnouncementBarsProps) {
  return (
    <DsSurface component="global-announcement-bars" label="Global announcement bars" {...props} />
  );
}
