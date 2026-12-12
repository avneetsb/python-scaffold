import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";
import { displayValue } from "./key-value-lists";

const CONTAINER_NAME = "definition";
const CONTAINER_CSS = `[data-definition-root] dd { margin: 0; }${containerRule(
  CONTAINER_NAME,
  "md",
  "[data-definition-root] dd { margin-inline-start: var(--ds-space-6); }",
)}`;

export interface DefinitionListsProps {
  terms?: ReadonlyArray<{ term: string; definition: string | null | undefined }>;
  label?: string;
  loading?: boolean;
  error?: string;
}

/** DefinitionLists: terms and their meanings; a missing definition is shown as an explicit dash; no terms says so (ADR-0014). */
export function DefinitionLists({
  terms = [
    { term: "Quorum", definition: "The minimum number of members needed to vote." },
    { term: "Proxy", definition: null },
  ],
  label = "Glossary",
  loading = false,
  error,
}: DefinitionListsProps) {
  let content: ReactNode;
  if (loading) content = <p role="status">Loading terms…</p>;
  else if (error) content = <p role="alert">{error}</p>;
  else if (terms.length === 0) content = <p>No terms defined.</p>;
  else
    content = (
      <dl aria-label={label} style={{ margin: 0 }}>
        {terms.map((t) => (
          <div key={t.term}>
            <dt style={{ fontWeight: "var(--ds-weight-semibold)" }}>{t.term}</dt>
            <dd>{displayValue(t.definition)}</dd>
          </div>
        ))}
      </dl>
    );

  return (
    <div
      data-definition-root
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
