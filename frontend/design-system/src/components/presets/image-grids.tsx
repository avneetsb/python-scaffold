/** Column count kept between 1 and 6, rounding fractions; a non-finite value is 3. */
export function gridColumns(columns: number): number {
  if (!Number.isFinite(columns)) return 3;
  return Math.min(6, Math.max(1, Math.round(columns)));
}

export interface ImageGridsProps {
  images?: ReadonlyArray<{ src: string; alt: string }>;
  columns?: number;
}

/** ImageGrids: a grid of pictures; the column count is bounded so a bad value cannot make the grid unusable (ADR-0014). */
export function ImageGrids({
  images = [
    { src: "/a.png", alt: "Mountain" },
    { src: "/b.png", alt: "Lake" },
  ],
  columns = 3,
}: ImageGridsProps) {
  const cols = gridColumns(columns);
  return (
    <div
      role="list"
      aria-label="Photos"
      data-columns={cols}
      style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
    >
      {images.map((img) => (
        <img key={img.src} role="listitem" src={img.src} alt={img.alt} />
      ))}
    </div>
  );
}
