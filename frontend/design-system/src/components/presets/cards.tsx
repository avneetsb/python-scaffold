import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "cards";
const CONTAINER_CSS = containerRule(
  CONTAINER_NAME,
  "md",
  "[data-cards-root] article { padding: var(--ds-space-5); }",
);

export interface CardsProps {
  title?: string;
  body?: string;
  footer?: React.ReactNode;
  loading?: boolean;
  error?: string;
}

/** Cards: a self-contained block of related content with a title, body and optional footer actions (ADR-0014). */
export function Cards({
  title = "Project",
  body = "A short summary of the project.",
  footer,
  loading = false,
  error,
}: CardsProps) {
  let content: React.ReactNode;
  if (loading) content = <p role="status">Loading…</p>;
  else if (error) content = <p role="alert">{error}</p>;
  else if (body.trim() === "") content = <p>No summary yet.</p>;
  else content = <p>{body}</p>;

  return (
    <div data-cards-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <article
        aria-label={title}
        aria-busy={loading}
        className="ds-card"
        style={{ color: "var(--ds-text)" }}
      >
        <h3>{title}</h3>
        {content}
        {footer && !loading ? <footer>{footer}</footer> : null}
      </article>
    </div>
  );
}
