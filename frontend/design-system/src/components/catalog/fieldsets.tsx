import { DsSurface, type DsSurfaceProps } from "../surface";

export type FieldsetsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Fieldsets — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function Fieldsets(props: FieldsetsProps) {
  return <DsSurface component="fieldsets" label="Fieldsets" {...props} />;
}
