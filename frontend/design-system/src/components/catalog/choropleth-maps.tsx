import { DsSurface, type DsSurfaceProps } from "../surface";

export interface ChoroplethMapsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Choropleth maps — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function ChoroplethMaps({ items, ...props }: ChoroplethMapsProps) {
  return (
    <DsSurface component="choropleth-maps" label="Choropleth maps" {...props}>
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
