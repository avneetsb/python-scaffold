/** A spacer size kept between 0 and 256 pixels, rounded; a non-finite size is 0. */
export function spacerPx(size: number): number {
  if (!Number.isFinite(size)) return 0;
  return Math.min(256, Math.max(0, Math.round(size)));
}

export interface SpacersProps {
  size?: number;
}

/** Spacers: empty space between two elements, with its size bounded so a bad value cannot push content off screen (ADR-0014). */
export function Spacers({ size = 16 }: SpacersProps) {
  const px = spacerPx(size);
  return <div aria-hidden="true" data-size={px} style={{ height: px }} />;
}
