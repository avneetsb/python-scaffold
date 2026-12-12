export interface KeyValueListsProps {
  entries?: ReadonlyArray<{ key: string; value: string | null | undefined }>;
  label?: string;
}

/** A missing value is shown as an explicit dash, never left as a blank cell that could be misread (ADR-0014). */
export function displayValue(value: string | null | undefined): string {
  return value === null || value === undefined || value.trim() === "" ? "—" : value;
}

/** KeyValueLists: labelled facts about one record; absent values are marked, not hidden (ADR-0014). */
export function KeyValueLists({
  entries = [
    { key: "Plan", value: "Team" },
    { key: "Renewal", value: null },
  ],
  label = "Details",
}: KeyValueListsProps) {
  if (entries.length === 0) return <p aria-label={label}>No details recorded.</p>;
  return (
    <dl aria-label={label}>
      {entries.map((e) => (
        <div key={e.key}>
          <dt>{e.key}</dt>
          <dd>{displayValue(e.value)}</dd>
        </div>
      ))}
    </dl>
  );
}
