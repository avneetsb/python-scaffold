import { DsSurface, type DsSurfaceProps } from "../surface";

export type NumericSteppersProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Numeric steppers — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function NumericSteppers(props: NumericSteppersProps) {
  return <DsSurface component="numeric-steppers" label="Numeric steppers" {...props} />;
}
