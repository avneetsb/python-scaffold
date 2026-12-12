/** Attributes for a link: an external link opens in a new tab and carries rel="noopener noreferrer" so the new page cannot reach back. */
export function linkAttributes(href: string, external: boolean): { target?: string; rel?: string } {
  return external ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

export interface InlineTextLinksProps {
  href?: string;
  external?: boolean;
  children?: React.ReactNode;
}

/** InlineTextLinks: a link inside a sentence; external links are marked safe to open in a new tab (ADR-0014). */
export function InlineTextLinks({
  href = "/docs",
  external = false,
  children = "the documentation",
}: InlineTextLinksProps) {
  return (
    <a href={href} {...linkAttributes(href, external)}>
      {children}
    </a>
  );
}
