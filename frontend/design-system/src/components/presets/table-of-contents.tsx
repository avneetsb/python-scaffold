export interface TableOfContentsProps {
  headings?: ReadonlyArray<{ id: string; text: string; level: number }>;
  activeId?: string;
  label?: string;
}

/** TableOfContents: the document outline, indented by heading level; the active section is marked. */
export function TableOfContents({
  headings = [
    { id: "intro", text: "Introduction", level: 1 },
    { id: "setup", text: "Setup", level: 2 },
    { id: "usage", text: "Usage", level: 1 },
  ],
  activeId,
  label = "On this page",
}: TableOfContentsProps) {
  return (
    <nav aria-label={label}>
      <ul>
        {headings.map((h) => (
          <li key={h.id} style={{ paddingLeft: `${(h.level - 1) * 12}px` }}>
            <a href={`#${h.id}`} aria-current={h.id === activeId ? "location" : undefined}>
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
