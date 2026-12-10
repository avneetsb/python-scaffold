import { DsSurface, type DsSurfaceProps } from "../surface";

export type PercentageInputsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Percentage inputs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function PercentageInputs(props: PercentageInputsProps) {
  return <DsSurface component="percentage-inputs" label="Percentage inputs" {...props} />;
}
