import type { ReactNode } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "fieldsets";
const CONTAINER_CSS = [
  "[data-fieldsets-root] fieldset { border: 1px solid var(--ds-border); border-radius: var(--ds-radius-md); padding: var(--ds-space-4); margin: 0; min-width: 0; color: var(--ds-text); }",
  "[data-fieldsets-root] legend { padding: 0 var(--ds-space-1); font-weight: var(--ds-weight-semibold); }",
  "[data-fieldsets-root] [data-fieldset-fields] { display: grid; gap: var(--ds-space-3); grid-template-columns: minmax(0, 1fr); }",
  "[data-fieldsets-root] input, [data-fieldsets-root] select, [data-fieldsets-root] textarea { min-height: 44px; }",
  "[data-fieldsets-root] fieldset:disabled { opacity: 0.6; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-fieldsets-root] [data-fieldset-fields] { grid-template-columns: repeat(2, minmax(0, 1fr)); }",
  ),
].join("\n");

export interface FieldsetsProps {
  legend?: string;
  disabled?: boolean;
  children?: ReactNode;
  loading?: boolean;
  error?: string;
}

/** Fieldsets: a group of related fields under one legend; disabling the group disables every field inside it, and a group with no fields says so (ADR-0014). */
export function Fieldsets({
  legend = "Shipping address",
  disabled = false,
  children = <input aria-label="Street" />,
  loading = false,
  error,
}: FieldsetsProps) {
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading fields…</p>;
  else
    content = (
      <fieldset disabled={disabled}>
        <legend>{legend}</legend>
        {children === null ? (
          <p>No fields in this group.</p>
        ) : (
          <div data-fieldset-fields>{children}</div>
        )}
      </fieldset>
    );
  return (
    <div
      data-fieldsets-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      {content}
    </div>
  );
}
