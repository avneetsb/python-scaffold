/** Column count for a viewport width: 1 below 640px, 2 below 1024px, otherwise 3 (ADR-0014 breakpoints). */
export function columnsFor(width: number): number {
  if (!Number.isFinite(width) || width < 640) return 1;
  if (width < 1024) return 2;
  return 3;
}

export interface ResponsiveGridSystemsProps {
  width?: number;
  items?: readonly string[];
  label?: string;
}

/** ResponsiveGridSystems: items laid out in as many columns as the width allows; the column count is stated for assistive use. */
export function ResponsiveGridSystems({
  width = 800,
  items = ["One", "Two", "Three", "Four"],
  label = "Cards",
}: ResponsiveGridSystemsProps) {
  const cols = columnsFor(width);
  if (items.length === 0) return <p aria-label={label}>No items to show.</p>;
  return (
    <ul
      aria-label={label}
      data-columns={cols}
      style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
