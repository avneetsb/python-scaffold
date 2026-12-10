import { DsSurface, type DsSurfaceProps } from "../surface";

export interface BubbleChartsProps extends Omit<DsSurfaceProps, "component" | "label"> {
  /** Optional data items rendered as a list. */
  items?: readonly string[];
}

/**
 * Bubble charts — design-system catalog component (Data).
 *
 * Scaffold surface composing the shared DsSurface base with data-item support.
 */
export function BubbleCharts({ items, ...props }: BubbleChartsProps) {
  return (
    <DsSurface component="bubble-charts" label="Bubble charts" {...props}>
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
