import { DsSurface, type DsSurfaceProps } from "../surface";

export interface NetworkNodeGraphsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Network/Node graphs — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function NetworkNodeGraphs({ items, ...props }: NetworkNodeGraphsProps) {
  return (
    <DsSurface component="network-node-graphs" label="Network/Node graphs" {...props}>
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
