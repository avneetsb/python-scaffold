import { DsSurface, type DsSurfaceProps } from "../surface";

export type StepperWizardsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Stepper wizards — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function StepperWizards(props: StepperWizardsProps) {
  return <DsSurface component="stepper-wizards" label="Stepper wizards" {...props} />;
}
