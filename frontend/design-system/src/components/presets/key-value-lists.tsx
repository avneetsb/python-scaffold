import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "key-value";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-key-value-root] dl > div { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: var(--ds-space-2); }",
);

export interface KeyValueListsProps {
  entries?: ReadonlyArray<{ key: string; value: string | null | undefined }>;
  label?: string;
  loading?: boolean;
  error?: string;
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
  loading = false,
  error,
}: KeyValueListsProps) {
  let content: ReactNode;
  if (loading) content = <p role="status">Loading details…</p>;
  else if (error) content = <p role="alert">{error}</p>;
  else if (entries.length === 0) content = <p>No details recorded.</p>;
  else
    content = (
      <dl aria-label={label} style={{ margin: 0 }}>
        {entries.map((e) => (
          <div key={e.key}>
            <dt style={{ fontWeight: "var(--ds-weight-semibold)" }}>{e.key}</dt>
            <dd style={{ margin: 0 }}>{displayValue(e.value)}</dd>
          </div>
        ))}
      </dl>
    );

  return (
    <div
      data-key-value-root
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        color: "var(--ds-text)",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      {content}
    </div>
  );
}
