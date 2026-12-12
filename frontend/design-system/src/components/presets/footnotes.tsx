/** Number for a footnote in order of first reference, starting at 1; a repeated reference keeps its number. */
export function footnoteNumbers(references: readonly string[]): Map<string, number> {
  const numbers = new Map<string, number>();
  for (const ref of references) {
    if (!numbers.has(ref)) numbers.set(ref, numbers.size + 1);
  }
  return numbers;
}

export interface FootnotesProps {
  notes?: ReadonlyArray<{ id: string; text: string }>;
  label?: string;
}

/** Footnotes: numbered notes at the foot of a page, each with a link back to where it was referenced (ADR-0014). */
export function Footnotes({
  notes = [
    { id: "src", text: "Source: 2025 annual survey." },
    { id: "method", text: "Method described in appendix B." },
  ],
  label = "Notes",
}: FootnotesProps) {
  return (
    <section aria-label={label}>
      <ol>
        {notes.map((n) => (
          <li key={n.id} id={`note-${n.id}`}>
            {n.text} <a href={`#ref-${n.id}`}>Back</a>
          </li>
        ))}
      </ol>
    </section>
  );
}
