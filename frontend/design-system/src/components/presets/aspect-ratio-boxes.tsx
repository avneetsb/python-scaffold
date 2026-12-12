/** A width:height ratio is valid when both parts are positive finite numbers; otherwise it falls back to 1:1. */
export function safeRatio(width: number, height: number): { width: number; height: number } {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0)
    return { width: 1, height: 1 };
  return { width, height };
}

export interface AspectRatioBoxesProps {
  ratioWidth?: number;
  ratioHeight?: number;
  children?: React.ReactNode;
}

/** AspectRatioBoxes: keeps content at a fixed proportion, such as 16:9 for video; an invalid ratio falls back to square (ADR-0014). */
export function AspectRatioBoxes({
  ratioWidth = 16,
  ratioHeight = 9,
  children = "Content",
}: AspectRatioBoxesProps) {
  const r = safeRatio(ratioWidth, ratioHeight);
  return (
    <div data-ratio={`${r.width}:${r.height}`} style={{ aspectRatio: `${r.width} / ${r.height}` }}>
      {children}
    </div>
  );
}
