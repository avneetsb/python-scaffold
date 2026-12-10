import { DsSurface, type DsSurfaceProps } from "../surface";

export type EmailInputsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Email inputs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function EmailInputs(props: EmailInputsProps) {
  return <DsSurface component="email-inputs" label="Email inputs" {...props} />;
}
