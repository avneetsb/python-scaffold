import { DsSurface, type DsSurfaceProps } from "../surface";

export type AutocompleteInputsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Autocomplete inputs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function AutocompleteInputs(props: AutocompleteInputsProps) {
  return <DsSurface component="autocomplete-inputs" label="Autocomplete inputs" {...props} />;
}
