import { DsSurface, type DsSurfaceProps } from "../surface";

export type PasswordFieldsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Password fields — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function PasswordFields(props: PasswordFieldsProps) {
  return <DsSurface component="password-fields" label="Password fields" {...props} />;
}
