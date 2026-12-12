export interface CardsProps {
  title?: string;
  body?: string;
  footer?: React.ReactNode;
}

/** Cards: a self-contained block of related content with a title, body and optional footer actions (ADR-0014). */
export function Cards({
  title = "Project",
  body = "A short summary of the project.",
  footer,
}: CardsProps) {
  return (
    <article aria-label={title} className="ds-card">
      <h3>{title}</h3>
      <p>{body}</p>
      {footer ? <footer>{footer}</footer> : null}
    </article>
  );
}
