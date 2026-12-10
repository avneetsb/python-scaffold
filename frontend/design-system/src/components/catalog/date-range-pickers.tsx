import { DsSurface, type DsSurfaceProps } from "../surface";

export type DateRangePickersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Date-range pickers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function DateRangePickers(props: DateRangePickersProps) {
  return <DsSurface component="date-range-pickers" label="Date-range pickers" {...props} />;
}
