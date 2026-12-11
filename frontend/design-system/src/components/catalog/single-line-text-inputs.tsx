import { DsSurface, type DsSurfaceProps } from "../surface";

export type SingleLineTextInputsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Single-line text inputs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function SingleLineTextInputs(props: SingleLineTextInputsProps) {
  return (
    <DsSurface component="single-line-text-inputs" label="Single-line text inputs" {...props} />
  );
}
