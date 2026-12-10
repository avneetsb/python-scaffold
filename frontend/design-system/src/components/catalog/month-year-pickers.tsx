import { DsSurface, type DsSurfaceProps } from "../surface";

export type MonthYearPickersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Month/Year pickers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function MonthYearPickers(props: MonthYearPickersProps) {
  return <DsSurface component="month-year-pickers" label="Month/Year pickers" {...props} />;
}
