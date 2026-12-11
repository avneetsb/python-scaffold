import { DsSurface, type DsSurfaceProps } from "../surface";

export type IndeterminateTriStateCheckboxesProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Indeterminate tri-state checkboxes — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function IndeterminateTriStateCheckboxes(props: IndeterminateTriStateCheckboxesProps) {
  return (
    <DsSurface
      component="indeterminate-tri-state-checkboxes"
      label="Indeterminate tri-state checkboxes"
      {...props}
    />
  );
}
