import { DsSurface, type DsSurfaceProps } from "../surface";

export type DatePickersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Date pickers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function DatePickers(props: DatePickersProps) {
  return <DsSurface component="date-pickers" label="Date pickers" {...props} />;
}
