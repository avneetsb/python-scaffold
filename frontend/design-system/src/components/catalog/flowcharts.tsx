import { DsSurface, type DsSurfaceProps } from "../surface";

export interface FlowchartsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Flowcharts — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function Flowcharts({ items, ...props }: FlowchartsProps) {
  return (
    <DsSurface component="flowcharts" label="Flowcharts" {...props}>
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
