import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "anchorlinks";
const CONTAINER_CSS = [
  "[data-anchor-links-root] a { display: inline-block; min-height: 44px; line-height: 44px; color: var(--ds-text-muted); text-decoration: none; }",
  "[data-anchor-links-root] a:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  "[data-anchor-links-root] a[aria-current] { color: var(--ds-text); font-weight: 600; text-decoration: underline; text-decoration-color: var(--ds-color-brand-600); }",
  "[data-anchor-links-root] ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-anchor-links-root] ul { flex-direction: row; flex-wrap: wrap; column-gap: 16px; }",
  ),
].join("\n");

/** An id that is safe to use in a CSS id selector: letters, digits, hyphens and underscores, starting with a letter. Pure. */
export function isSafeAnchorId(id: string): boolean {
  return /^[A-Za-z][A-Za-z0-9_-]*$/.test(id);
}

export interface AnchorLinksProps {
  links?: ReadonlyArray<{ id: string; label: string }>;
  activeId?: string;
  label?: string;
}

/**
 * AnchorLinks: in-page links to sections. Each target section gets a scroll margin so it lands below a fixed header;
 * the link for the section in view carries aria-current="location". With no sections the component says so.
 */
export function AnchorLinks({
  links = [
    { id: "overview", label: "Overview" },
    { id: "details", label: "Details" },
  ],
  activeId,
  label = "Page sections",
}: AnchorLinksProps) {
  if (links.length === 0) return <p aria-label={label}>No sections on this page.</p>;
  const offsets = links
    .filter((link) => isSafeAnchorId(link.id))
    .map((link) => `#${link.id} { scroll-margin-top: var(--ds-space-8); }`);
  return (
    <div
      data-anchor-links-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{[CONTAINER_CSS, ...offsets].join("\n")}</style>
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
    </div>
  );
}
