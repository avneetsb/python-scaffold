import type { ReactNode } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "form-sections";
const CONTAINER_CSS = [
  "[data-form-sections-root] section { display: grid; gap: var(--ds-space-3); padding: var(--ds-space-4) 0; border-top: 1px solid var(--ds-border); color: var(--ds-text); }",
  "[data-form-sections-root] [data-form-sections-header] { display: flex; flex-direction: column; gap: var(--ds-space-1); }",
  "[data-form-sections-root] h3 { margin: 0; font-size: var(--ds-text-lg); font-weight: var(--ds-weight-semibold); }",
  "[data-form-sections-root] [data-form-sections-progress] { margin: 0; color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-form-sections-root] [data-form-sections-header] { flex-direction: row; justify-content: space-between; align-items: baseline; }",
  ),
].join("\n");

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
  children?: ReactNode;
  loading?: boolean;
  error?: string;
}

/** FormSections: a titled group of fields that states how many required fields are complete; an incomplete section is marked so (ADR-0014). */
export function FormSections({
  title = "Contact",
  required = ["name", "email"],
  values = { name: "Ada", email: "" },
  children,
  loading = false,
  error,
}: FormSectionsProps) {
  const done = filledRequired(values, required);
  const progress =
    required.length === 0
      ? "No required fields."
      : `${done} of ${required.length} required complete`;
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">{`Loading ${title.toLowerCase()}…`}</p>;
  else
    content = (
      <section aria-label={title} data-complete={String(done === required.length)}>
        <div data-form-sections-header>
          <h3>{title}</h3>
          <p data-form-sections-progress>{progress}</p>
        </div>
        {children ?? <p>No fields in this section.</p>}
      </section>
    );
  return (
    <div
      data-form-sections-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      {content}
    </div>
  );
}
