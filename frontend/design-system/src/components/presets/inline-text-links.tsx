import type { ReactNode } from "react";
import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "inlinelink";
const CONTAINER_CSS = [
  "[data-inline-link-root] a { color: var(--ds-color-info-600); text-decoration: underline; text-underline-offset: 2px; }",
  "[data-inline-link-root] a:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-inline-link-root] a { text-underline-offset: 3px; text-decoration-thickness: 2px; }",
  ),
].join("\n");

/** Attributes for a link: an external link opens in a new tab and carries rel="noopener noreferrer" so the new page cannot reach back. */
export function linkAttributes(href: string, external: boolean): { target?: string; rel?: string } {
  return external ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

export interface InlineTextLinksProps {
  href?: string;
  external?: boolean;
  children?: ReactNode;
}

/**
 * InlineTextLinks: a link inside a sentence. It is underlined, not coloured alone. An external link opens in a new tab,
 * and a visually hidden note tells screen-reader users so. The root is an inline-block container so the sentence keeps
 * its flow.
 */
export function InlineTextLinks({
  href = "/docs",
  external = false,
  children = "the documentation",
}: InlineTextLinksProps) {
  return (
    <span
      data-inline-link-root
      style={{
        display: "inline-block",
        maxWidth: "100%",
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
      }}
    >
      <style>{CONTAINER_CSS}</style>
      <a href={href} {...linkAttributes(href, external)}>
        {children}
        {external ? <span className="ds-sr-only"> (opens in a new tab)</span> : null}
      </a>
    </span>
  );
}
