import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";

/**
 * Form field kernel: label, description, error and validation state wired to
 * one control through `aria-describedby`. The control is passed as a child and
 * receives `id`, `aria-describedby` and `aria-invalid`; errors are announced
 * with `role="alert"`. Pure id and description logic lives in
 * `describedByIds`, so the wiring is tested without a browser. No runtime
 * dependency.
 */

export type ValidationState = "none" | "valid" | "invalid";

/** Space-separated ids for `aria-describedby`, in reading order: description then error. Pure. */
export function describedByIds(
  descriptionId: string | undefined,
  errorId: string | undefined,
): string | undefined {
  const ids = [descriptionId, errorId].filter(
    (x): x is string => typeof x === "string" && x.length > 0,
  );
  return ids.length > 0 ? ids.join(" ") : undefined;
}

export interface FormFieldProps {
  label: string;
  description?: string;
  error?: string;
  state?: ValidationState;
  children: ReactElement;
}

/** Wrap one control with its label, description and error, wired for assistive technology. */
export function FormField({ label, description, error, state, children }: FormFieldProps) {
  const baseId = useId();
  const controlId = `${baseId}-control`;
  const descriptionId = description ? `${baseId}-description` : undefined;
  const errorId = error ? `${baseId}-error` : undefined;
  const invalid = state === "invalid" || (state === undefined && Boolean(error));

  const control: ReactNode = isValidElement(children)
    ? cloneElement(children as ReactElement<Record<string, unknown>>, {
        id: controlId,
        "aria-describedby": describedByIds(descriptionId, errorId),
        "aria-invalid": invalid ? true : undefined,
      })
    : children;

  return (
    <div data-state={invalid ? "invalid" : (state ?? "none")}>
      <label htmlFor={controlId}>{label}</label>
      {description ? <p id={descriptionId}>{description}</p> : null}
      {control}
      {error ? (
        <p id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
