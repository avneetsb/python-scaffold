import { DsSurface, type DsSurfaceProps } from "../surface";

export interface StatusIndicatorsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Status indicators — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function StatusIndicators({ items, ...props }: StatusIndicatorsProps) {
  return (
    <DsSurface component="status-indicators" label="Status indicators" {...props}>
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
