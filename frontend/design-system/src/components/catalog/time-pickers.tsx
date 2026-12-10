import { DsSurface, type DsSurfaceProps } from "../surface";

export type TimePickersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Time pickers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function TimePickers(props: TimePickersProps) {
  return <DsSurface component="time-pickers" label="Time pickers" {...props} />;
}
