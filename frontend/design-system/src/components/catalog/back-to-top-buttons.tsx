import { DsSurface, type DsSurfaceProps } from "../surface";

export type BackToTopButtonsProps = Omit<DsSurfaceProps, "component" | "label">;

/**
 * Back to top buttons — design-system catalog component.
 *
 * Scaffold surface composing the shared DsSurface base.
 */
export function BackToTopButtons(props: BackToTopButtonsProps) {
  return <DsSurface component="back-to-top-buttons" label="Back to top buttons" {...props} />;
}
