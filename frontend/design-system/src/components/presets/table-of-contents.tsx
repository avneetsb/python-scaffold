import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "toc";
const CONTAINER_CSS = [
  "[data-toc-root] a { display: block; min-height: 44px; line-height: 44px; color: var(--ds-text-muted); text-decoration: none; }",
  "[data-toc-root] a:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  "[data-toc-root] a[aria-current] { color: var(--ds-text); font-weight: 600; box-shadow: inset 2px 0 0 var(--ds-color-brand-600); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-toc-root] nav { max-width: 280px; border-inline-start: 1px solid var(--ds-border); padding-inline-start: 12px; }",
  ),
].join("\n");

export interface TableOfContentsProps {
  headings?: ReadonlyArray<{ id: string; text: string; level: number }>;
  activeId?: string;
  label?: string;
  loading?: boolean;
}

/**
 * TableOfContents: the in-page outline, an ordered list of links to the headings, indented by heading level. The section
 * in view carries aria-current="location"; the caller sets which section is active.
 */
export function TableOfContents({
  headings = [
    { id: "intro", text: "Introduction", level: 1 },
    { id: "setup", text: "Setup", level: 2 },
    { id: "usage", text: "Usage", level: 1 },
  ],
  activeId,
  label = "On this page",
  loading = false,
}: TableOfContentsProps) {
  if (loading) return <p role="status">Loading headings…</p>;
  if (headings.length === 0) return <p>No headings on this page.</p>;
  return (
    <div data-toc-root style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}>
      <style>{CONTAINER_CSS}</style>
      <nav aria-label={label}>
        <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
          {headings.map((h) => (
            <li key={h.id} style={{ paddingLeft: `${(h.level - 1) * 12}px` }}>
              <a href={`#${h.id}`} aria-current={h.id === activeId ? "location" : undefined}>
                {h.text}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
