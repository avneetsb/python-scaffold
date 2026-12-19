import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "error";
const CONTAINER_CSS = [
  "[data-error-root] [data-error] { display: flex; flex-direction: column; align-items: flex-start; gap: var(--ds-space-3); padding: var(--ds-space-5) var(--ds-space-4); background: var(--ds-surface); color: var(--ds-text); border: 1px solid var(--ds-border); border-radius: var(--ds-radius-md); }",
  "[data-error-root] [data-error] p { margin: 0; }",
  "[data-error-root] [data-error-code] { color: var(--ds-text-muted); font-size: var(--ds-text-sm); }",
  "[data-error-root] button { min-height: 44px; min-width: 44px; padding-inline: var(--ds-space-4); }",
  containerRule(
    "error",
    "md",
    "[data-error-root] [data-error] { align-items: center; text-align: center; padding: var(--ds-space-7) var(--ds-space-5); } [data-error-root] button { align-self: center; }",
  ),
].join("\n");

export interface ErrorPagesProps {
  code?: number;
  message?: string;
  onRetry?: () => void;
}

/** ErrorPages: says what went wrong in plain words, without blaming the user, and offers a retry; the code is shown so support can match the report. A blank message falls back to a generic sentence (ADR-0014). */
export function ErrorPages({
  code = 500,
  message = "Something went wrong on our side.",
  onRetry,
}: ErrorPagesProps) {
  const text = message.trim() === "" ? "No details were given for this error." : message;
  return (
    <div data-error-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <section role="alert" aria-label={`Error ${code}`} data-error>
        <p data-code={code} data-error-code>
          Error {code}
        </p>
        <p>{text}</p>
        {onRetry ? (
          <button type="button" onClick={() => onRetry()}>
            Try again
          </button>
        ) : null}
      </section>
    </div>
  );
}
