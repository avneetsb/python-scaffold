import { displayValue } from "./key-value-lists";

export interface DefinitionListsProps {
  terms?: ReadonlyArray<{ term: string; definition: string | null | undefined }>;
  label?: string;
}

/** DefinitionLists: terms and their meanings; a missing definition is shown as an explicit dash; no terms says so (ADR-0014). */
export function DefinitionLists({
  terms = [
    { term: "Quorum", definition: "The minimum number of members needed to vote." },
    { term: "Proxy", definition: null },
  ],
  label = "Glossary",
}: DefinitionListsProps) {
  if (terms.length === 0) return <p aria-label={label}>No terms defined.</p>;
  return (
    <dl aria-label={label}>
      {terms.map((t) => (
        <div key={t.term}>
          <dt>{t.term}</dt>
          <dd>{displayValue(t.definition)}</dd>
        </div>
      ))}
    </dl>
  );
}
