export type CalloutTone = "note" | "tip" | "warning";

/** The heading a tone announces with; an unknown tone falls back to "Note" rather than inventing one. */
export function calloutHeading(tone: string): string {
  if (tone === "tip") return "Tip";
  if (tone === "warning") return "Warning";
  return "Note";
}

export interface CalloutBoxesProps {
  tone?: CalloutTone;
  children?: React.ReactNode;
}

/** CalloutBoxes: a note set apart from the text, labelled by its tone so the kind of note is clear without colour (ADR-0014). */
export function CalloutBoxes({
  tone = "note",
  children = "Read this before you start.",
}: CalloutBoxesProps) {
  return (
    <aside aria-label={calloutHeading(tone)} data-tone={tone}>
      <strong>{calloutHeading(tone)}:</strong> {children}
    </aside>
  );
}
