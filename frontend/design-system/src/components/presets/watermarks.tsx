import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "watermark";
const CONTAINER_CSS = `[data-watermark-root] [data-opacity] { font-size: var(--ds-text-lg); }${containerRule(
  CONTAINER_NAME,
  "md",
  "[data-watermark-root] [data-opacity] { font-size: var(--ds-text-2xl); }",
)}`;

/** Watermark opacity kept between 0.05 and 0.5 so it stays visible but never hides the content; a non-finite value uses 0.1. */
export function watermarkOpacity(value: number): number {
  if (!Number.isFinite(value)) return 0.1;
  return Math.min(0.5, Math.max(0.05, value));
}

export interface WatermarksProps {
  text?: string;
  opacity?: number;
}

/** Watermarks: faint text laid over a document to mark its status, such as DRAFT; the opacity is bounded and the mark is hidden from assistive technology (ADR-0014). */
export function Watermarks({ text = "DRAFT", opacity = 0.15 }: WatermarksProps) {
  if (text.trim() === "") return null;
  const bounded = watermarkOpacity(opacity);
  return (
    <div
      data-watermark-root
      style={{
        containerType: "inline-size",
        containerName: CONTAINER_NAME,
        position: "relative",
        minHeight: "4rem",
        overflow: "hidden",
      }}
    >
      <style>{CONTAINER_CSS}</style>
      <div
        aria-hidden="true"
        data-opacity={bounded}
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          userSelect: "none",
          color: "var(--ds-text)",
          fontWeight: "var(--ds-weight-bold)",
          opacity: bounded,
          transform: "rotate(-30deg)",
        }}
      >
        {text}
      </div>
    </div>
  );
}
