export interface HeroBannersProps {
  headline?: string;
  callToAction?: string;
  onAction?: () => void;
}

/** HeroBanners: the prominent message at the top of a page with one main action; the action reports when chosen (ADR-0014). */
export function HeroBanners({
  headline = "Build dashboards in minutes",
  callToAction = "Get started",
  onAction,
}: HeroBannersProps) {
  return (
    <section aria-label="Welcome">
      <h1>{headline}</h1>
      <button type="button" onClick={() => onAction?.()}>
        {callToAction}
      </button>
    </section>
  );
}
