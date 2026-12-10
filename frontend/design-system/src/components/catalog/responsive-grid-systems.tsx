import { DsSurface, type DsSurfaceProps } from "../surface";

export interface ResponsiveGridSystemsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Responsive grid systems — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function ResponsiveGridSystems({ items, ...props }: ResponsiveGridSystemsProps) {
  return (
    <DsSurface component="responsive-grid-systems" label="Responsive grid systems" {...props}>
      {items ? (
        <ul className="ds-surface__list">
          {items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      ) : undefined}
    </DsSurface>
  );
}
