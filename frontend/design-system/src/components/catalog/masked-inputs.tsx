import { DsSurface, type DsSurfaceProps } from "../surface";

export type MaskedInputsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Masked inputs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function MaskedInputs(props: MaskedInputsProps) {
  return <DsSurface component="masked-inputs" label="Masked inputs" {...props} />;
}
