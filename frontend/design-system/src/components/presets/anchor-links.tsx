export interface AnchorLinksProps {
  links?: ReadonlyArray<{ id: string; label: string }>;
  activeId?: string;
  label?: string;
}

/** AnchorLinks: in-page links; the link for the section in view is marked as the current location; with no sections it says so (ADR-0014). */
export function AnchorLinks({
  links = [
    { id: "overview", label: "Overview" },
    { id: "details", label: "Details" },
  ],
  activeId,
  label = "Page sections",
}: AnchorLinksProps) {
  if (links.length === 0) return <p aria-label={label}>No sections on this page.</p>;
  return (
    <nav aria-label={label}>
      <ul>
        {links.map((link) => (
          <li key={link.id}>
            <a href={`#${link.id}`} aria-current={link.id === activeId ? "location" : undefined}>
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
