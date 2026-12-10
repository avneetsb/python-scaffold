import { DsSurface, type DsSurfaceProps } from "../surface";

export type DatetimePickersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Datetime pickers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function DatetimePickers(props: DatetimePickersProps) {
  return <DsSurface component="datetime-pickers" label="Datetime pickers" {...props} />;
}
