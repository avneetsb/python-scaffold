import type { ReactNode } from "react";

import { containerRule } from "../kernels/responsive";

const CONTAINER_NAME = "aspect-ratio-boxes";
const CONTAINER_CSS = [
  "[data-aspect-ratio-boxes-root] [data-ar-box] { position: relative; width: 100%; overflow: hidden; display: flex; align-items: center; justify-content: center; border-radius: var(--ds-radius-md); background: var(--ds-surface-muted); color: var(--ds-text); }",
  "[data-aspect-ratio-boxes-root] [data-ar-box] p { margin: 0; padding: var(--ds-space-3); }",
  containerRule(
    CONTAINER_NAME,
    "md",
    "[data-aspect-ratio-boxes-root] [data-ar-box] { max-width: 640px; }",
  ),
].join("\n");

/** A width:height ratio is valid when both parts are positive finite numbers; otherwise it falls back to 1:1. */
export function safeRatio(width: number, height: number): { width: number; height: number } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0)
    return { width: 1, height: 1 };
  return { width, height };
}

export interface AspectRatioBoxesProps {
  ratioWidth?: number;
  ratioHeight?: number;
  children?: ReactNode;
  loading?: boolean;
  error?: string;
}

/** AspectRatioBoxes: keeps content at a fixed proportion, such as 16:9 for video; an invalid ratio falls back to square and is marked invalid (ADR-0014). */
export function AspectRatioBoxes({
  ratioWidth = 16,
  ratioHeight = 9,
  children = "Content",
  loading = false,
  error,
}: AspectRatioBoxesProps) {
  const r = safeRatio(ratioWidth, ratioHeight);
  const invalid = r.width !== ratioWidth || r.height !== ratioHeight;
  let content: ReactNode;
  if (error) content = <p role="alert">{error}</p>;
  else if (loading) content = <p role="status">Loading content…</p>;
  else if (children === null) content = <p>No content to show.</p>;
  else content = children;
  return (
    <div
      data-aspect-ratio-boxes-root
      style={{ containerType: "inline-size", containerName: CONTAINER_NAME }}
    >
      <style>{CONTAINER_CSS}</style>
      <div
        data-ar-box
        data-ratio={`${r.width}:${r.height}`}
        data-invalid={String(invalid)}
        aria-busy={loading}
        style={{ aspectRatio: `${r.width} / ${r.height}` }}
      >
        {content}
      </div>
    </div>
  );
}
