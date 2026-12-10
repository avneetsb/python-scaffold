import { DsSurface, type DsSurfaceProps } from "../surface";

export type CurrencyInputsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Currency inputs — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function CurrencyInputs(props: CurrencyInputsProps) {
  return <DsSurface component="currency-inputs" label="Currency inputs" {...props} />;
}
