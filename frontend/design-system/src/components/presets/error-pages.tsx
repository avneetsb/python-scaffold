export interface ErrorPagesProps {
  code?: number;
  message?: string;
  onRetry?: () => void;
}

/** ErrorPages: says what went wrong and offers a retry; the code is shown so support can match the report (ADR-0014). */
export function ErrorPages({
  code = 500,
  message = "Something went wrong on our side.",
  onRetry,
}: ErrorPagesProps) {
  return (
    <section role="alert" aria-label={`Error ${code}`}>
      <p data-code={code}>Error {code}</p>
      <p>{message}</p>
      {onRetry ? (
        <button type="button" onClick={() => onRetry()}>
          Try again
        </button>
      ) : null}
    </section>
  );
}
