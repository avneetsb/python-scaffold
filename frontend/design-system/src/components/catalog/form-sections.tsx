import { DsSurface, type DsSurfaceProps } from "../surface";

export type FormSectionsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Form sections — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function FormSections(props: FormSectionsProps) {
  return <DsSurface component="form-sections" label="Form sections" {...props} />;
}
