export interface FieldsetsProps {
  legend?: string;
  disabled?: boolean;
  children?: React.ReactNode;
}

/** Fieldsets: a group of related fields under one legend; disabling the group disables every field inside it (ADR-0014). */
export function Fieldsets({
  legend = "Shipping address",
  disabled = false,
  children = <input aria-label="Street" />,
}: FieldsetsProps) {
  return (
    <fieldset disabled={disabled}>
      <legend>{legend}</legend>
      {children}
    </fieldset>
  );
}
