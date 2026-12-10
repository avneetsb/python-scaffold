import { DsSurface, type DsSurfaceProps } from "../surface";

export type PhoneNumberInputsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Phone number inputs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function PhoneNumberInputs(props: PhoneNumberInputsProps) {
  return <DsSurface component="phone-number-inputs" label="Phone number inputs" {...props} />;
}
