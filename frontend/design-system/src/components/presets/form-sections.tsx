/** Number of required fields that have a non-blank value. */
export function filledRequired(
  values: Readonly<Record<string, string>>,
  required: readonly string[],
): number {
  return required.filter((k) => (values[k] ?? "").trim() !== "").length;
}

export interface FormSectionsProps {
  title?: string;
  required?: readonly string[];
  values?: Readonly<Record<string, string>>;
  children?: React.ReactNode;
}

/** FormSections: a titled group of fields that states how many required fields are complete (ADR-0014). */
export function FormSections({
  title = "Contact",
  required = ["name", "email"],
  values = { name: "Ada", email: "" },
  children,
}: FormSectionsProps) {
  const done = filledRequired(values, required);
  return (
    <section aria-label={title}>
      <h3>{title}</h3>
      <p>
        {done} of {required.length} required complete
      </p>
      {children ?? <p>No fields in this section.</p>}
    </section>
  );
}
