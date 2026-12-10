import { DsSurface, type DsSurfaceProps } from "../surface";

export interface SankeyDiagramsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Sankey diagrams — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function SankeyDiagrams({ items, ...props }: SankeyDiagramsProps) {
  return (
    <DsSurface component="sankey-diagrams" label="Sankey diagrams" {...props}>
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
