/**
 * Data-table alternative for a chart (research canvas.md, accessibility: "provide
 * a table alternative for the chart"). Pairs each label with its value and builds
 * a caption that states the range, so the chart's data is readable without sight.
 * Pure; no DOM. No runtime dependency.
 */

export interface TableRow {
  readonly label: string;
  readonly value: number;
}

/** Rows for the table. Labels and values must have the same length. Pure. */
export function tableRows(labels: readonly string[], values: readonly number[]): TableRow[] {
  if (labels.length !== values.length) {
    throw new Error(`Label and value counts differ: ${labels.length} vs ${values.length}`);
  }
  return labels.map((label, i) => ({ label, value: values[i] ?? Number.NaN }));
}

/** Caption that states the number of points and the minimum and maximum. Pure. */
export function tableCaption(rows: readonly TableRow[], unit = ""): string {
  if (rows.length === 0) return "No data points.";
  const values = rows.map((r) => r.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const suffix = unit ? ` ${unit}` : "";
  return `${rows.length} data points, from ${min}${suffix} to ${max}${suffix}.`;
}
