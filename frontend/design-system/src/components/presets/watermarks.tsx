/** Watermark opacity kept between 0.05 and 0.5 so it stays visible but never hides the content; a non-finite value uses 0.1. */
export function watermarkOpacity(value: number): number {
  if (!Number.isFinite(value)) return 0.1;
  return Math.min(0.5, Math.max(0.05, value));
}

export interface WatermarksProps {
  text?: string;
  opacity?: number;
}

/** Watermarks: faint text laid over a document to mark its status, such as DRAFT; the opacity is bounded (ADR-0014). */
export function Watermarks({ text = "DRAFT", opacity = 0.15 }: WatermarksProps) {
  return (
    <div
      aria-hidden="true"
      data-opacity={watermarkOpacity(opacity)}
      style={{ opacity: watermarkOpacity(opacity) }}
    >
      {text}
    </div>
  );
}
