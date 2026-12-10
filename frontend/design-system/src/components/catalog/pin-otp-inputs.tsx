import { DsSurface, type DsSurfaceProps } from "../surface";

export type PINOTPInputsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * PIN/OTP inputs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function PINOTPInputs(props: PINOTPInputsProps) {
  return <DsSurface component="pin-otp-inputs" label="PIN/OTP inputs" {...props} />;
}
