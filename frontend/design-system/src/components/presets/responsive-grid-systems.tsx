import { breakpointFor, containerRule, type Breakpoint } from "../kernels/responsive";

const CONTAINER_NAME = "rgrid";
const CONTAINER_CSS = [
  "[data-rgrid-root] ul { display: grid; gap: 8px; list-style: none; margin: 0; padding: 0; grid-template-columns: minmax(0, 1fr); }",
  "[data-rgrid-root] li { min-height: 44px; display: flex; align-items: center; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-rgrid-root] ul { grid-template-columns: repeat(var(--rgrid-columns, 2), minmax(0, 1fr)); }",
  ),
].join("\n");

const COLUMNS_BY_BREAKPOINT: Readonly<Record<Breakpoint, number>> = { sm: 1, md: 2, lg: 3 };

/** Column count for a width: 1 below 640px, 2 below 1024px, otherwise 3 (ADR-0014 breakpoints, from the responsive kernel). */
export function columnsFor(width: number): number {
  return COLUMNS_BY_BREAKPOINT[breakpointFor(width)];
}

export interface ResponsiveGridSystemsProps {
  width?: number;
  items?: readonly string[];
  label?: string;
  emptyText?: string;
  loading?: boolean;
  error?: string;
}

/**
 * ResponsiveGridSystems: items in one column on narrow containers and in the column count the width allows from 640 CSS
 * pixels. The count is stated in `data-columns` for assistive use and for tests (ADR-0014).
 */
export function ResponsiveGridSystems({
  width = 800,
  items = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta"],
  label = "Cards",
  emptyText = "No items to show.",
  loading = false,
  error,
}: ResponsiveGridSystemsProps) {
  const columns = columnsFor(width);
  return (
    <div data-rgrid-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      {error ? (
        <p role="alert">{error}</p>
      ) : loading ? (
        <p role="status" aria-live="polite">
          Loading items
        </p>
      ) : items.length === 0 ? (
        <p>{emptyText}</p>
      ) : (
        <ul
          aria-label={label}
          data-columns={columns}
          style={{ ["--rgrid-columns" as string]: columns }}
        >
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
