import { useId, type ReactNode } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "hero-banners";
const CONTAINER_CSS = [
  "[data-hero-banners-root] section { display: grid; gap: var(--ds-space-3); padding: var(--ds-space-5) var(--ds-space-4); background: var(--ds-surface-muted); color: var(--ds-text); border-radius: var(--ds-radius-md); }",
  "[data-hero-banners-root] h1 { margin: 0; font-size: var(--ds-text-xl); font-weight: var(--ds-weight-bold); line-height: var(--ds-leading-tight); }",
  "[data-hero-banners-root] button { justify-self: start; min-height: 44px; min-width: 44px; padding-inline: var(--ds-space-4); border-radius: var(--ds-radius-sm); border: 1px solid var(--ds-color-brand-600); background: var(--ds-color-brand-600); color: var(--ds-color-neutral-0); font: inherit; cursor: pointer; }",
  "[data-hero-banners-root] button:disabled { opacity: 0.5; cursor: not-allowed; }",
  "[data-hero-banners-root] button:focus-visible { outline: 2px solid var(--ds-color-brand-600); outline-offset: 2px; }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-hero-banners-root] section { padding: var(--ds-space-7) var(--ds-space-6); } [data-hero-banners-root] h1 { font-size: var(--ds-text-2xl); }",
  ),
].join("\n");

export interface HeroBannersProps {
  headline?: string;
  callToAction?: string;
  onAction?: () => void;
  disabled?: boolean;
  loading?: boolean;
  error?: string;
}

/** HeroBanners: the prominent message at the top of a page with one main action; the action reports when chosen, and a blank headline is an explicit empty state (ADR-0014). */
export function HeroBanners({
  headline = "Build dashboards in minutes",
  callToAction = "Get started",
  onAction,
  disabled = false,
  loading = false,
  error,
}: HeroBannersProps) {
  const headingId = useId();
  const hasHeadline = headline.trim() !== "";
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading banner…</p>;
  else if (!hasHeadline) content = <p>No banner message to show.</p>;
  else
    content = (
      <>
        <h1 id={headingId}>{headline}</h1>
        <button type="button" disabled={disabled} onClick={() => onAction?.()}>
          {callToAction}
        </button>
      </>
    );
  return (
    <div
      data-hero-banners-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <section aria-labelledby={!error && !loading && hasHeadline ? headingId : undefined}>
        {content}
      </section>
    </div>
  );
}
